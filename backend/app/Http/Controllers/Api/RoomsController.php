<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\RoomsService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoomsController extends Controller
{
    use AuditsActions;

    protected RoomsService $roomsService;

    public function __construct(RoomsService $roomsService)
    {
        $this->roomsService = $roomsService;
    }

    /**
     * List rooms.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'roomNumber', 'floor',
                'ebotRoomTypeId', 'status', 'isActive',
                'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->roomsService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single room.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->roomsService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new room.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'roomNumber' => 'required|string|max:20',
            'ebotRoomTypeId' => 'required|integer',
            'ebotHotelId' => 'required|integer',
            'floor' => 'nullable|string|max:10',
            'status' => 'nullable|in:available,occupied,maintenance,cleaning',
            'isActive' => 'nullable|boolean',
            'notes' => 'nullable|string|max:500',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'roomNumber', 'ebotRoomTypeId', 'ebotHotelId', 'floor',
                'status', 'isActive', 'notes'
            ]);

            $response = $this->roomsService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'rooms',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /rooms', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a room.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'roomNumber' => 'sometimes|required|string|max:20',
            'ebotRoomTypeId' => 'sometimes|required|integer',
            'floor' => 'nullable|string|max:10',
            'status' => 'nullable|in:available,occupied,maintenance,cleaning',
            'isActive' => 'nullable|boolean',
            'notes' => 'nullable|string|max:500',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->roomsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'roomNumber', 'ebotRoomTypeId', 'floor',
                'status', 'isActive', 'notes'
            ]);

            $response = $this->roomsService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'rooms',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /rooms/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update room status.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:available,occupied,maintenance,cleaning',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->roomsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $response = $this->roomsService->updateStatus($id, $request->input('status'), $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update_status',
                'rooms',
                $id,
                ['status' => $before['status'] ?? null],
                ['status' => $request->input('status')],
                $this->buildAuditMeta($request, "PATCH /rooms/{$id}/status", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete a room.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->roomsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $this->roomsService->delete($id, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'rooms',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /rooms/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get rooms grouped by floor.
     */
    public function byFloor(Request $request): JsonResponse
    {
        try {
            $params = $request->only(['ebotHotelId', 'status', 'isActive']);
            $hotelId = $this->getHotelId($request);

            $grouped = $this->roomsService->getGroupedByFloor($params, $hotelId);

            return $this->success($grouped);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
