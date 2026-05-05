<?php

namespace App\Services;

use App\Integrations\Ebot\EbotApiClient;

/**
 * OA Channels Service
 *
 * Handles OA Channel CRUD operations and Hotel mappings via eBot API.
 *
 * Routes managed:
 * - GET    /oa/channels                       - List OA channels
 * - GET    /oa/channels/:id                   - Get OA channel detail with hotels
 * - POST   /oa/channels                       - Create OA channel
 * - PUT    /oa/channels/:id                   - Update OA channel
 * - PATCH  /oa/channels/:id/status            - Toggle status
 * - DELETE /oa/channels/:id                   - Delete OA channel
 *
 * - GET    /oa/channels/:oaId/hotels          - List hotels by OA
 * - POST   /oa/channels/:oaId/hotels          - Attach hotel to OA
 * - PATCH  /oa/channels/:oaId/hotels/:hotelId - Update mapping
 * - PATCH  /oa/channels/:oaId/hotels/:hotelId/primary - Set default hotel
 * - DELETE /oa/channels/:oaId/hotels/:hotelId - Detach hotel from OA
 *
 * - GET    /oa/hotels/:hotelId/channels       - List OA channels by hotel
 */
class OaChannelsService extends BaseEbotService
{
    protected string $resourcePath = 'admin/api/v1/oa/channels';

    /**
     * List all OA channels with pagination and filters.
     */
    public function list(array $params = [], ?int $hotelId = null): array
    {
        // OA channels don't need hotel context
        return $this->client->get($this->resourcePath, $params);
    }

    /**
     * Get OA channel detail with hotels list.
     */
    public function get(int $id, ?int $hotelId = null): array
    {
        return $this->client->get("{$this->resourcePath}/{$id}");
    }

    /**
     * Create new OA channel.
     */
    public function create(array $data, ?int $hotelId = null): array
    {
        return $this->client->post($this->resourcePath, ['data' => $data]);
    }

    /**
     * Update OA channel.
     */
    public function update(int $id, array $data, ?int $hotelId = null): array
    {
        return $this->client->put("{$this->resourcePath}/{$id}", ['data' => $data]);
    }

    /**
     * Toggle OA channel status (enable/disable).
     */
    public function toggleStatus(int $id, bool $isActive): array
    {
        return $this->client->patch("{$this->resourcePath}/{$id}/status", [
            'isActive' => $isActive,
        ]);
    }

    /**
     * Delete OA channel.
     *
     * @throws Exception if OA has hotel mappings
     */
    public function delete(int $id, ?int $hotelId = null): array
    {
        return $this->client->delete("{$this->resourcePath}/{$id}");
    }

    // ============================================
    // HOTEL MAPPING OPERATIONS
    // ============================================

    /**
     * Get all hotels for an OA channel.
     */
    public function getHotelsByOa(int $oaId): array
    {
        return $this->client->get("{$this->resourcePath}/{$oaId}/hotels");
    }

    /**
     * Attach hotel to OA channel.
     *
     * @param int $oaId OA Channel ID
     * @param array $data Hotel mapping data (hotelId, isDefault, displayOrder, hotelAlias)
     */
    public function attachHotel(int $oaId, array $data): array
    {
        return $this->client->post("{$this->resourcePath}/{$oaId}/hotels", ['data' => $data]);
    }

    /**
     * Update hotel mapping settings.
     */
    public function updateHotelMapping(int $oaId, int $hotelId, array $data): array
    {
        return $this->client->patch("{$this->resourcePath}/{$oaId}/hotels/{$hotelId}", $data);
    }

    /**
     * Set hotel as default for OA channel.
     */
    public function setDefaultHotel(int $oaId, int $hotelId): array
    {
        return $this->client->patch("{$this->resourcePath}/{$oaId}/hotels/{$hotelId}/primary", []);
    }

    /**
     * Detach hotel from OA channel.
     */
    public function detachHotel(int $oaId, int $hotelId): array
    {
        return $this->client->delete("{$this->resourcePath}/{$oaId}/hotels/{$hotelId}");
    }

    /**
     * Get all OA channels for a hotel.
     */
    public function getOasByHotel(int $hotelId): array
    {
        return $this->client->get("admin/api/v1/oa/hotels/{$hotelId}/channels");
    }
}
