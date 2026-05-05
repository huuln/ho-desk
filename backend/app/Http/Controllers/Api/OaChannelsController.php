<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\OaChannelsService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * OA Channels Controller
 *
 * Handles OA Channel management and Hotel mappings.
 *
 * Routes:
 * - GET    /admin/oa/channels                       - List OA channels
 * - GET    /admin/oa/channels/:id                   - Get OA detail with hotels
 * - POST   /admin/oa/channels                       - Create OA channel
 * - PUT    /admin/oa/channels/:id                   - Update OA channel
 * - PATCH  /admin/oa/channels/:id/status            - Toggle status
 * - DELETE /admin/oa/channels/:id                   - Delete OA channel
 *
 * - GET    /admin/oa/channels/:oaId/hotels          - List hotels by OA
 * - POST   /admin/oa/channels/:oaId/hotels          - Attach hotel
 * - PATCH  /admin/oa/channels/:oaId/hotels/:hotelId - Update mapping
 * - PATCH  /admin/oa/channels/:oaId/hotels/:hotelId/primary - Set default
 * - DELETE /admin/oa/channels/:oaId/hotels/:hotelId - Detach hotel
 *
 * - GET    /admin/oa/hotels/:hotelId/channels       - List OA channels by hotel
 */
class OaChannelsController extends Controller
{
    use AuditsActions;

    protected OaChannelsService $oaChannelsService;

    public function __construct(OaChannelsService $oaChannelsService)
    {
        $this->oaChannelsService = $oaChannelsService;
    }

    // ============================================
    // OA CHANNEL CRUD OPERATIONS
    // ============================================

    /**
     * List OA channels with pagination and filters.
     *
     * Query params:
     * - platform: zalo|facebook|telegram|whatsapp|line|webchat
     * - isActive: true|false
     * - search: search by oa_id or oa_name
     * - page, limit, sortBy, sortOrder
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'oaId', 'oaName',
                'platform', 'isActive', 'sortBy', 'sortOrder'
            ]);

            $response = $this->oaChannelsService->list($params);

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get OA channel detail with hotels list.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $response = $this->oaChannelsService->get($id);

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create new OA channel.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'oaId' => 'required|string|max:100',
            'oaName' => 'required|string|max:255',
            'platform' => 'required|in:zalo,facebook,telegram,whatsapp,line,webchat',
            'isActive' => 'nullable|boolean',
            'configJson' => 'nullable|array',
        ]);

        try {
            $data = $request->only([
                'oaId', 'oaName', 'platform', 'isActive', 'configJson'
            ]);

            $response = $this->oaChannelsService->create($data);

            // Audit log
            $this->audit(
                $request,
                'create',
                'oa_channels',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /oa/channels', 201)
            );

            return $this->success($response['data'] ?? $response, 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update OA channel.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'oaName' => 'sometimes|required|string|max:255',
            'platform' => 'sometimes|required|in:zalo,facebook,telegram,whatsapp,line,webchat',
            'isActive' => 'nullable|boolean',
            'configJson' => 'nullable|array',
        ]);

        try {
            // Get before state
            $beforeResponse = $this->oaChannelsService->get($id);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'oaName', 'platform', 'isActive', 'configJson'
            ]);

            $response = $this->oaChannelsService->update($id, $data);

            // Audit log
            $this->audit(
                $request,
                'update',
                'oa_channels',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /oa/channels/{$id}", 200)
            );

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Toggle OA channel status (enable/disable).
     */
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'isActive' => 'required|boolean',
        ]);

        try {
            // Get before state
            $beforeResponse = $this->oaChannelsService->get($id);
            $before = $beforeResponse['data'] ?? null;

            $response = $this->oaChannelsService->toggleStatus($id, $request->input('isActive'));

            // Audit log
            $this->audit(
                $request,
                'toggle_status',
                'oa_channels',
                $id,
                ['isActive' => $before['isActive'] ?? null],
                ['isActive' => $request->input('isActive')],
                $this->buildAuditMeta($request, "PATCH /oa/channels/{$id}/status", 200)
            );

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete OA channel.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            // Get before state
            $beforeResponse = $this->oaChannelsService->get($id);
            $before = $beforeResponse['data'] ?? null;

            $this->oaChannelsService->delete($id);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'oa_channels',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /oa/channels/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    // ============================================
    // HOTEL MAPPING OPERATIONS
    // ============================================

    /**
     * Get all hotels for an OA channel.
     */
    public function getHotels(Request $request, int $oaId): JsonResponse
    {
        try {
            $response = $this->oaChannelsService->getHotelsByOa($oaId);

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Attach hotel to OA channel.
     */
    public function attachHotel(Request $request, int $oaId): JsonResponse
    {
        $request->validate([
            'hotelId' => 'required|integer|min:1',
            'isDefault' => 'nullable|boolean',
            'displayOrder' => 'nullable|integer|min:0',
            'hotelAlias' => 'nullable|string|max:100',
        ]);

        try {
            $data = $request->only([
                'hotelId', 'isDefault', 'displayOrder', 'hotelAlias'
            ]);

            $response = $this->oaChannelsService->attachHotel($oaId, $data);

            // Audit log
            $this->audit(
                $request,
                'attach_hotel',
                'oa_channel_hotels',
                null,
                null,
                [
                    'oaChannelId' => $oaId,
                    'hotelId' => $data['hotelId'],
                    ...$response['data'] ?? []
                ],
                $this->buildAuditMeta($request, "POST /oa/channels/{$oaId}/hotels", 201)
            );

            return $this->success($response['data'] ?? $response, 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update hotel mapping settings.
     */
    public function updateHotelMapping(Request $request, int $oaId, int $hotelId): JsonResponse
    {
        $request->validate([
            'isDefault' => 'nullable|boolean',
            'displayOrder' => 'nullable|integer|min:0',
            'hotelAlias' => 'nullable|string|max:100',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $data = $request->only([
                'isDefault', 'displayOrder', 'hotelAlias', 'isActive'
            ]);

            $response = $this->oaChannelsService->updateHotelMapping($oaId, $hotelId, $data);

            // Audit log
            $this->audit(
                $request,
                'update_hotel_mapping',
                'oa_channel_hotels',
                null,
                null,
                [
                    'oaChannelId' => $oaId,
                    'hotelId' => $hotelId,
                    ...$data
                ],
                $this->buildAuditMeta($request, "PATCH /oa/channels/{$oaId}/hotels/{$hotelId}", 200)
            );

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Set hotel as default for OA channel.
     */
    public function setDefaultHotel(Request $request, int $oaId, int $hotelId): JsonResponse
    {
        try {
            $response = $this->oaChannelsService->setDefaultHotel($oaId, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'set_default_hotel',
                'oa_channel_hotels',
                null,
                null,
                [
                    'oaChannelId' => $oaId,
                    'hotelId' => $hotelId,
                    'isDefault' => true,
                ],
                $this->buildAuditMeta($request, "PATCH /oa/channels/{$oaId}/hotels/{$hotelId}/primary", 200)
            );

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Detach hotel from OA channel.
     */
    public function detachHotel(Request $request, int $oaId, int $hotelId): JsonResponse
    {
        try {
            $this->oaChannelsService->detachHotel($oaId, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'detach_hotel',
                'oa_channel_hotels',
                null,
                [
                    'oaChannelId' => $oaId,
                    'hotelId' => $hotelId,
                ],
                null,
                $this->buildAuditMeta($request, "DELETE /oa/channels/{$oaId}/hotels/{$hotelId}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get all OA channels for a hotel.
     */
    public function getOasByHotel(Request $request, int $hotelId): JsonResponse
    {
        try {
            $response = $this->oaChannelsService->getOasByHotel($hotelId);

            return $this->success($response['data'] ?? $response);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
