<?php

namespace App\Services;

class BookingsService extends BaseEbotService
{
    protected string $resourcePath = 'bookings';

    /**
     * Get booking by reference.
     */
    public function getByReference(string $bookingReference, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->get("bookings/reference/{$bookingReference}");
    }

    /**
     * Cancel a booking.
     */
    public function cancel(int $id, array $payload, ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->post("bookings/{$id}/cancel", $payload);
    }

    /**
     * Check-in a booking.
     */
    public function checkIn(int $id, array $payload = [], ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->post("bookings/{$id}/check-in", $payload);
    }

    /**
     * Check-out a booking.
     */
    public function checkOut(int $id, array $payload = [], ?int $hotelId = null): array
    {
        if ($hotelId !== null) {
            $this->client->setHotelId($hotelId);
        }

        return $this->client->post("bookings/{$id}/check-out", $payload);
    }

    /**
     * Get allowed status transitions for a booking status.
     */
    public static function getAllowedTransitions(string $currentStatus): array
    {
        $transitions = [
            'pending' => ['confirmed', 'cancelled'],
            'confirmed' => ['checked_in', 'cancelled', 'no_show'],
            'checked_in' => ['checked_out', 'cancelled'],
            'checked_out' => [],
            'cancelled' => [],
            'no_show' => [],
        ];

        return $transitions[$currentStatus] ?? [];
    }

    /**
     * Check if an action is allowed for a booking status.
     */
    public static function canPerformAction(string $currentStatus, string $action): bool
    {
        $actionMap = [
            'cancel' => ['pending', 'confirmed', 'checked_in'],
            'check_in' => ['confirmed'],
            'check_out' => ['checked_in'],
        ];

        return in_array($currentStatus, $actionMap[$action] ?? []);
    }
}
