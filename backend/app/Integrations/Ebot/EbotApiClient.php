<?php

namespace App\Integrations\Ebot;

use App\Exceptions\EbotApiException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class EbotApiClient
{
    protected string $baseUrl;
    protected string $apiKey;
    protected int $timeout;
    protected int $retries;
    protected int $retryDelay;
    protected bool $loggingEnabled;
    protected string $logChannel;
    protected ?int $hotelId = null;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('ebot.base_url'), '/');
        $this->apiKey = config('ebot.api_key');
        $this->timeout = config('ebot.timeout', 10);
        $this->retries = config('ebot.retry', 2);
        $this->retryDelay = config('ebot.retry_delay', 100);
        $this->loggingEnabled = config('ebot.logging.enabled', true);
        $this->logChannel = config('ebot.logging.channel', 'stack');
    }

    /**
     * Set hotel context for requests.
     */
    public function setHotelId(?int $hotelId): self
    {
        $this->hotelId = $hotelId;
        return $this;
    }

    /**
     * Get hotel context.
     */
    public function getHotelId(): ?int
    {
        return $this->hotelId;
    }

    /**
     * Build HTTP client with common configuration.
     */
    protected function buildClient(): PendingRequest
    {
        $requestId = (string) Str::uuid();

        $headers = [
            'Authorization' => 'Bearer ' . $this->apiKey,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
            'X-Request-Id' => $requestId,
        ];

        if ($this->hotelId) {
            $headers['X-Hotel-Id'] = (string) $this->hotelId;
        }

        return Http::withHeaders($headers)
            ->timeout($this->timeout)
            ->retry($this->retries, $this->retryDelay, function ($exception) {
                return $exception instanceof ConnectionException;
            });
    }

    /**
     * Make a GET request.
     */
    public function get(string $path, array $params = []): array
    {
        return $this->request('GET', $path, ['query' => $params]);
    }

    /**
     * Make a POST request.
     */
    public function post(string $path, array $data = []): array
    {
        return $this->request('POST', $path, ['json' => ['data' => $data]]);
    }

    /**
     * Make a PUT request.
     */
    public function put(string $path, array $data = []): array
    {
        return $this->request('PUT', $path, ['json' => ['data' => $data]]);
    }

    /**
     * Make a PATCH request.
     */
    public function patch(string $path, array $data = []): array
    {
        return $this->request('PATCH', $path, ['json' => ['data' => $data]]);
    }

    /**
     * Make a DELETE request.
     */
    public function delete(string $path): array
    {
        return $this->request('DELETE', $path);
    }

    /**
     * Execute HTTP request.
     */
    protected function request(string $method, string $path, array $options = []): array
    {
        $url = $this->baseUrl . '/' . ltrim($path, '/');
        $requestId = (string) Str::uuid();
        $startTime = microtime(true);

        $this->logRequest($method, $url, $options, $requestId);

        try {
            $client = $this->buildClient();

            $response = match (strtoupper($method)) {
                'GET' => $client->get($url, $options['query'] ?? []),
                'POST' => $client->post($url, $options['json'] ?? []),
                'PUT' => $client->put($url, $options['json'] ?? []),
                'PATCH' => $client->patch($url, $options['json'] ?? []),
                'DELETE' => $client->delete($url),
                default => throw new EbotApiException("Unsupported HTTP method: {$method}"),
            };

            $duration = round((microtime(true) - $startTime) * 1000, 2);
            $this->logResponse($response, $requestId, $duration);

            return $this->handleResponse($response, $requestId);
        } catch (ConnectionException $e) {
            $this->logError($e, $requestId);
            throw new EbotApiException(
                'Connection to eBot API failed: ' . $e->getMessage(),
                'CONNECTION_ERROR',
                503,
                null,
                $requestId,
                $e
            );
        } catch (EbotApiException $e) {
            throw $e;
        } catch (\Throwable $e) {
            $this->logError($e, $requestId);
            throw new EbotApiException(
                'Unexpected error: ' . $e->getMessage(),
                'UNEXPECTED_ERROR',
                500,
                null,
                $requestId,
                $e
            );
        }
    }

    /**
     * Handle API response.
     */
    protected function handleResponse(Response $response, string $requestId): array
    {
        $statusCode = $response->status();
        $body = $response->json() ?? [];

        // Handle 204 No Content
        if ($statusCode === 204) {
            return ['success' => true, 'data' => null];
        }

        // Handle successful responses
        if ($response->successful()) {
            return $body;
        }

        // Handle error responses
        $errorCode = $body['error']['code'] ?? null;
        $errorMessage = $body['error']['message'] ?? 'Unknown error from eBot API';
        $errorDetails = $body['error']['details'] ?? null;

        throw EbotApiException::fromHttpStatus(
            $statusCode,
            $errorMessage,
            $errorCode,
            $errorDetails,
            $requestId
        );
    }

    /**
     * Log request details.
     */
    protected function logRequest(string $method, string $url, array $options, string $requestId): void
    {
        if (!$this->loggingEnabled) {
            return;
        }

        $logData = [
            'request_id' => $requestId,
            'method' => $method,
            'url' => $url,
            'hotel_id' => $this->hotelId,
        ];

        // Mask sensitive data in logs
        if (isset($options['json'])) {
            $logData['body'] = $options['json'];
        }
        if (isset($options['query'])) {
            $logData['query'] = $options['query'];
        }

        Log::channel($this->logChannel)->info('eBot API Request', $logData);
    }

    /**
     * Log response details.
     */
    protected function logResponse(Response $response, string $requestId, float $duration): void
    {
        if (!$this->loggingEnabled) {
            return;
        }

        $logData = [
            'request_id' => $requestId,
            'status' => $response->status(),
            'duration_ms' => $duration,
        ];

        if ($response->failed()) {
            $logData['body'] = $response->json();
        }

        $logLevel = $response->successful() ? 'info' : 'warning';
        Log::channel($this->logChannel)->$logLevel('eBot API Response', $logData);
    }

    /**
     * Log error details.
     */
    protected function logError(\Throwable $e, string $requestId): void
    {
        if (!$this->loggingEnabled) {
            return;
        }

        Log::channel($this->logChannel)->error('eBot API Error', [
            'request_id' => $requestId,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
    }

    /**
     * Get masked API key for logging.
     */
    protected function getMaskedApiKey(): string
    {
        if (strlen($this->apiKey) <= 8) {
            return '****';
        }
        return substr($this->apiKey, 0, 4) . '****' . substr($this->apiKey, -4);
    }
}
