<?php

namespace App\Services;

class HotelsService extends BaseEbotService
{
    protected string $resourcePath = 'hotels';

    /**
     * Get hotel by code.
     */
    public function getByCode(string $hotelCode, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("hotels/code/{$hotelCode}");
    }

    /**
     * Update hotel status.
     */
    public function updateStatus(int $id, string $status, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->patch("hotels/{$id}/status", ['status' => $status]);
    }
}
