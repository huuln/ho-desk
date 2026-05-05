<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\HotelsService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HotelsController extends Controller
{
    use AuditsActions;

    protected HotelsService $hotelsService;

    public function __construct(HotelsService $hotelsService)
    {
        $this->hotelsService = $hotelsService;
    }

    /**
     * List hotels.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'hotelCode', 'hotelName',
                'status', 'city', 'country', 'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->hotelsService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single hotel.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->hotelsService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new hotel.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'hotelCode' => 'required|string|max:50',
            'hotelName' => 'required|string|max:255',
            'shortHotels' => 'required|string|max:100',
            'hotelNameEn' => 'nullable|string|max:255',
            'hotelNameVi' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email',
            'website' => 'nullable|url',
            'starRating' => 'nullable|integer|between:1,5',
            'status' => 'nullable|in:active,inactive,maintenance',
            'checkInTime' => 'nullable|date_format:H:i',
            'checkOutTime' => 'nullable|date_format:H:i',
            'currency' => 'nullable|string|size:3',
            'timezone' => 'nullable|string',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'hotelCode', 'hotelName', 'shortHotels', 'hotelNameEn', 'hotelNameVi',
                'address', 'city', 'country', 'phone', 'email', 'website',
                'starRating', 'status', 'checkInTime', 'checkOutTime',
                'currency', 'timezone'
            ]);

            $response = $this->hotelsService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'hotels',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /hotels', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a hotel.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'hotelCode' => 'sometimes|required|string|max:50',
            'hotelName' => 'sometimes|required|string|max:255',
            'shortHotels' => 'sometimes|required|string|max:100',
            'hotelNameEn' => 'nullable|string|max:255',
            'hotelNameVi' => 'nullable|string|max:255',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:50',
            'email' => 'nullable|email',
            'website' => 'nullable|url',
            'starRating' => 'nullable|integer|between:1,5',
            'status' => 'nullable|in:active,inactive,maintenance',
            'checkInTime' => 'nullable|date_format:H:i',
            'checkOutTime' => 'nullable|date_format:H:i',
            'currency' => 'nullable|string|size:3',
            'timezone' => 'nullable|string',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->hotelsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'hotelCode', 'hotelName', 'shortHotels', 'hotelNameEn', 'hotelNameVi',
                'address', 'city', 'country', 'phone', 'email', 'website',
                'starRating', 'status', 'checkInTime', 'checkOutTime',
                'currency', 'timezone'
            ]);

            $response = $this->hotelsService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'hotels',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /hotels/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update hotel status.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:active,inactive,maintenance',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->hotelsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $response = $this->hotelsService->updateStatus($id, $request->input('status'), $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update_status',
                'hotels',
                $id,
                ['status' => $before['status'] ?? null],
                ['status' => $request->input('status')],
                $this->buildAuditMeta($request, "PATCH /hotels/{$id}/status", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete a hotel.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->hotelsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $this->hotelsService->delete($id, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'hotels',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /hotels/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
