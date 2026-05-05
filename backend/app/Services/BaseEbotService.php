<?php

namespace App\Services;

use App\Integrations\Ebot\EbotApiClient;

abstract class BaseEbotService
{
    protected EbotApiClient $client;
    protected string $resourcePath;

    public function __construct(EbotApiClient $client)
    {
        $this->client = $client;
    }

    /**
     * Set hotel context for the service.
     */
    public function forHotel(?int $hotelId): self
    {
        $this->client->setHotelId($hotelId);
        return $this;
    }

    /**
     * List resources with pagination and filters.
     */
    public function list(array $params = [], ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get($this->resourcePath, $params);
    }

    /**
     * Get a single resource by ID.
     */
    public function get(int $id, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("{$this->resourcePath}/{$id}");
    }

    /**
     * Create a new resource.
     */
    public function create(array $data, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->post($this->resourcePath, $data);
    }

    /**
     * Update an existing resource.
     */
    public function update(int $id, array $data, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->put("{$this->resourcePath}/{$id}", $data);
    }

    /**
     * Partially update an existing resource.
     */
    public function patch(int $id, array $data, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->patch("{$this->resourcePath}/{$id}", $data);
    }

    /**
     * Delete a resource.
     */
    public function delete(int $id, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->delete("{$this->resourcePath}/{$id}");
    }

    /**
     * Extract paginated items from response.
     */
    protected function extractItems(array $response): array
    {
        return $response['data']['items'] ?? [];
    }

    /**
     * Extract pagination info from response.
     */
    protected function extractPagination(array $response): array
    {
        $data = $response['data'] ?? [];
        return [
            'total' => $data['total'] ?? 0,
            'page' => $data['page'] ?? 1,
            'limit' => $data['limit'] ?? 20,
        ];
    }

    /**
     * Extract single item data from response.
     */
    protected function extractData(array $response): ?array
    {
        return $response['data'] ?? null;
    }
}
