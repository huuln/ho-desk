<?php

namespace App\Services;

class RoomTypesService extends BaseEbotService
{
    protected string $resourcePath = 'room-types';

    /**
     * Get room type by code.
     */
    public function getByCode(string $roomTypeCode, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("room-types/code/{$roomTypeCode}");
    }
}
