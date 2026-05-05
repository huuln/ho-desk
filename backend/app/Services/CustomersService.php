<?php

namespace App\Services;

class CustomersService extends BaseEbotService
{
    protected string $resourcePath = 'customers';

    /**
     * Get customer by code.
     */
    public function getByCode(string $customerCode, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("customers/code/{$customerCode}");
    }

    /**
     * Verify customer ID.
     */
    public function verifyId(int $id, array $payload, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->post("customers/{$id}/verify-id", $payload);
    }

    /**
     * Get customer bookings.
     */
    public function getBookings(int $customerId, array $params = [], ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        $params['ebotCustomerId'] = $customerId;
        return $this->client->get('bookings', $params);
    }
}
