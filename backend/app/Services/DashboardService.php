<?php

namespace App\Services;

use App\Integrations\Ebot\EbotApiClient;

class DashboardService
{
    protected EbotApiClient $client;
    protected HotelsService $hotelsService;
    protected BookingsService $bookingsService;
    protected CustomersService $customersService;
    protected RoomsService $roomsService;

    public function __construct(
        EbotApiClient $client,
        HotelsService $hotelsService,
        BookingsService $bookingsService,
        CustomersService $customersService,
        RoomsService $roomsService
    ) {
        $this->client = $client;
        $this->hotelsService = $hotelsService;
        $this->bookingsService = $bookingsService;
        $this->customersService = $customersService;
        $this->roomsService = $roomsService;
    }

    /**
     * Get dashboard summary KPIs.
     */
    public function getSummary(?int $hotelId = null): array
    {
        // Fetch data from various endpoints
        $hotelsResponse = $this->hotelsService->list(['limit' => 1], $hotelId);
        $bookingsResponse = $this->bookingsService->list(['limit' => 1], $hotelId);
        $customersResponse = $this->customersService->list(['limit' => 1], $hotelId);
        $roomsResponse = $this->roomsService->list(['limit' => 1], $hotelId);

        // Get today's bookings
        $today = date('Y-m-d');
        $todayCheckIns = $this->bookingsService->list([
            'checkInDateFrom' => $today,
            'checkInDateTo' => $today,
            'limit' => 1,
        ], $hotelId);

        $todayCheckOuts = $this->bookingsService->list([
            'checkOutDateFrom' => $today,
            'checkOutDateTo' => $today,
            'limit' => 1,
        ], $hotelId);

        // Get bookings by status
        $confirmedBookings = $this->bookingsService->list([
            'bookingStatus' => 'confirmed',
            'limit' => 1,
        ], $hotelId);

        $checkedInBookings = $this->bookingsService->list([
            'bookingStatus' => 'checked_in',
            'limit' => 1,
        ], $hotelId);

        return [
            'kpi' => [
                'total_hotels' => $hotelsResponse['data']['total'] ?? 0,
                'total_bookings' => $bookingsResponse['data']['total'] ?? 0,
                'total_customers' => $customersResponse['data']['total'] ?? 0,
                'total_rooms' => $roomsResponse['data']['total'] ?? 0,
            ],
            'today' => [
                'check_ins' => $todayCheckIns['data']['total'] ?? 0,
                'check_outs' => $todayCheckOuts['data']['total'] ?? 0,
            ],
            'bookings_by_status' => [
                'confirmed' => $confirmedBookings['data']['total'] ?? 0,
                'checked_in' => $checkedInBookings['data']['total'] ?? 0,
            ],
            'generated_at' => now()->toIso8601String(),
        ];
    }
}
