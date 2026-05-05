<?php

namespace App\Services;

class ServicesService extends BaseEbotService
{
    protected string $resourcePath = 'services';

    /**
     * Get service by code.
     */
    public function getByCode(string $serviceCode, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("services/code/{$serviceCode}");
    }
}
