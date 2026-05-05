<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\RoomTypesService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoomTypesController extends Controller
{
    use AuditsActions;

    protected RoomTypesService $roomTypesService;

    public function __construct(RoomTypesService $roomTypesService)
    {
        $this->roomTypesService = $roomTypesService;
    }

    /**
     * List room types.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'roomTypeCode', 'roomTypeName',
                'isActive', 'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->roomTypesService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single room type.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->roomTypesService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new room type.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'roomTypeCode' => 'required|string|max:50',
            'roomTypeName' => 'required|string|max:255',
            'roomTypeNameEn' => 'nullable|string|max:255',
            'roomTypeNameVi' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'basePrice' => 'required|numeric|min:0',
            'maxOccupancy' => 'required|integer|min:1',
            'maxAdults' => 'required|integer|min:1',
            'maxChildren' => 'nullable|integer|min:0',
            'bedType' => 'nullable|string|max:50',
            'roomSize' => 'nullable|numeric|min:0',
            'amenities' => 'nullable|array',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'roomTypeCode', 'roomTypeName', 'roomTypeNameEn', 'roomTypeNameVi',
                'description', 'basePrice', 'maxOccupancy', 'maxAdults', 'maxChildren',
                'bedType', 'roomSize', 'amenities', 'isActive'
            ]);

            $response = $this->roomTypesService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'room_types',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /room-types', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a room type.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'roomTypeCode' => 'sometimes|required|string|max:50',
            'roomTypeName' => 'sometimes|required|string|max:255',
            'roomTypeNameEn' => 'nullable|string|max:255',
            'roomTypeNameVi' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'basePrice' => 'sometimes|required|numeric|min:0',
            'maxOccupancy' => 'sometimes|required|integer|min:1',
            'maxAdults' => 'sometimes|required|integer|min:1',
            'maxChildren' => 'nullable|integer|min:0',
            'bedType' => 'nullable|string|max:50',
            'roomSize' => 'nullable|numeric|min:0',
            'amenities' => 'nullable|array',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->roomTypesService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'roomTypeCode', 'roomTypeName', 'roomTypeNameEn', 'roomTypeNameVi',
                'description', 'basePrice', 'maxOccupancy', 'maxAdults', 'maxChildren',
                'bedType', 'roomSize', 'amenities', 'isActive'
            ]);

            $response = $this->roomTypesService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'room_types',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /room-types/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete a room type.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->roomTypesService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $this->roomTypesService->delete($id, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'room_types',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /room-types/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
