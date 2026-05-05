<?php

namespace App\Services;

class RoomsService extends BaseEbotService
{
    protected string $resourcePath = 'rooms';

    /**
     * Update room status.
     */
    public function updateStatus(int $id, string $status, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->patch("rooms/{$id}/status", ['status' => $status]);
    }

    /**
     * Get rooms grouped by floor.
     */
    public function getGroupedByFloor(array $params = [], ?int $hotelId = null): array
    {
        $response = $this->list($params, $hotelId);
        $rooms = $response['data']['items'] ?? [];

        $grouped = [];
        foreach ($rooms as $room) {
            $floor = $room['floor'] ?? 'Unknown';
            if (!isset($grouped[$floor])) {
                $grouped[$floor] = [];
            }
            $grouped[$floor][] = $room;
        }

        ksort($grouped);
        return $grouped;
    }
}
