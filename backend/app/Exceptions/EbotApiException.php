<?php

namespace App\Exceptions;

use Exception;

class EbotApiException extends Exception
{
    protected string $errorCode;
    protected ?array $details;
    protected ?string $requestId;

    public function __construct(
        string $message,
        string $errorCode = 'EBOT_API_ERROR',
        int $httpCode = 500,
        ?array $details = null,
        ?string $requestId = null,
        ?\Throwable $previous = null
    ) {
        parent::__construct($message, $httpCode, $previous);
        $this->errorCode = $errorCode;
        $this->details = $details;
        $this->requestId = $requestId;
    }

    public function getErrorCode(): string
    {
        return $this->errorCode;
    }

    public function getDetails(): ?array
    {
        return $this->details;
    }

    public function getRequestId(): ?string
    {
        return $this->requestId;
    }

    public function toArray(): array
    {
        return [
            'code' => $this->errorCode,
            'message' => $this->getMessage(),
            'details' => $this->details,
            'request_id' => $this->requestId,
        ];
    }

    /**
     * Create exception from HTTP status code.
     */
    public static function fromHttpStatus(
        int $statusCode,
        ?string $message = null,
        ?string $errorCode = null,
        ?array $details = null,
        ?string $requestId = null
    ): self {
        $defaultMessages = [
            401 => 'Unauthorized - Invalid or missing API key',
            403 => 'Forbidden - Insufficient permissions',
            404 => 'Resource not found',
            422 => 'Unprocessable entity - Business rule violation',
            429 => 'Rate limit exceeded',
            500 => 'Internal server error from eBot API',
            503 => 'eBot API service unavailable',
        ];

        $defaultCodes = [
            401 => 'UNAUTHORIZED',
            403 => 'FORBIDDEN',
            404 => 'NOT_FOUND',
            422 => 'BUSINESS_ERROR',
            429 => 'RATE_LIMIT_EXCEEDED',
            500 => 'INTERNAL_ERROR',
            503 => 'SERVICE_UNAVAILABLE',
        ];

        return new self(
            $message ?? $defaultMessages[$statusCode] ?? 'Unknown error',
            $errorCode ?? $defaultCodes[$statusCode] ?? 'UNKNOWN_ERROR',
            $statusCode,
            $details,
            $requestId
        );
    }
}
