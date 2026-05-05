<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\BookingsService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingsController extends Controller
{
    use AuditsActions;

    protected BookingsService $bookingsService;

    public function __construct(BookingsService $bookingsService)
    {
        $this->bookingsService = $bookingsService;
    }

    /**
     * List bookings.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'bookingReference', 'ebotHotelId',
                'ebotCustomerId', 'bookingStatus', 'paymentStatus', 'channelSource',
                'checkInDateFrom', 'checkInDateTo', 'checkOutDateFrom', 'checkOutDateTo',
                'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->bookingsService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single booking.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->bookingsService->get($id, $hotelId);

            // Add allowed actions based on current status
            $data = $response['data'];
            $data['allowed_actions'] = [
                'can_cancel' => BookingsService::canPerformAction($data['bookingStatus'], 'cancel'),
                'can_check_in' => BookingsService::canPerformAction($data['bookingStatus'], 'check_in'),
                'can_check_out' => BookingsService::canPerformAction($data['bookingStatus'], 'check_out'),
            ];

            return $this->success($data);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Cancel a booking.
     */
    public function cancel(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'cancellationReason' => 'required|string|max:500',
            'cancelledBy' => 'nullable|string|max:100',
            'refundAmount' => 'nullable|numeric|min:0',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->bookingsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            // Check if action is allowed
            if (!BookingsService::canPerformAction($before['bookingStatus'] ?? '', 'cancel')) {
                return $this->error(
                    "Cannot cancel booking with status: {$before['bookingStatus']}",
                    'INVALID_STATUS_TRANSITION',
                    422
                );
            }

            $payload = $request->only(['cancellationReason', 'cancelledBy', 'refundAmount']);
            $response = $this->bookingsService->cancel($id, $payload, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'cancel',
                'bookings',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "POST /bookings/{$id}/cancel", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Check-in a booking.
     */
    public function checkIn(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'actualCheckIn' => 'nullable|date',
            'checkedInBy' => 'nullable|string|max:100',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->bookingsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            // Check if action is allowed
            if (!BookingsService::canPerformAction($before['bookingStatus'] ?? '', 'check_in')) {
                return $this->error(
                    "Cannot check-in booking with status: {$before['bookingStatus']}",
                    'INVALID_STATUS_TRANSITION',
                    422
                );
            }

            $payload = $request->only(['actualCheckIn', 'checkedInBy']);
            $response = $this->bookingsService->checkIn($id, $payload, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'check_in',
                'bookings',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "POST /bookings/{$id}/check-in", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Check-out a booking.
     */
    public function checkOut(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'actualCheckOut' => 'nullable|date',
            'checkedOutBy' => 'nullable|string|max:100',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->bookingsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            // Check if action is allowed
            if (!BookingsService::canPerformAction($before['bookingStatus'] ?? '', 'check_out')) {
                return $this->error(
                    "Cannot check-out booking with status: {$before['bookingStatus']}",
                    'INVALID_STATUS_TRANSITION',
                    422
                );
            }

            $payload = $request->only(['actualCheckOut', 'checkedOutBy']);
            $response = $this->bookingsService->checkOut($id, $payload, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'check_out',
                'bookings',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "POST /bookings/{$id}/check-out", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }
}
