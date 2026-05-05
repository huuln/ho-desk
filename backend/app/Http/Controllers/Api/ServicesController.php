<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\ServicesService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServicesController extends Controller
{
    use AuditsActions;

    protected ServicesService $servicesService;

    public function __construct(ServicesService $servicesService)
    {
        $this->servicesService = $servicesService;
    }

    /**
     * List services.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'serviceCode', 'serviceName',
                'category', 'isActive', 'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->servicesService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single service.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->servicesService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new service.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'serviceCode' => 'required|string|max:50',
            'serviceName' => 'required|string|max:255',
            'serviceNameEn' => 'nullable|string|max:255',
            'serviceNameVi' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'category' => 'nullable|string|max:100',
            'basePrice' => 'required|numeric|min:0',
            'currency' => 'nullable|string|size:3',
            'unit' => 'nullable|string|max:50',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'serviceCode', 'serviceName', 'serviceNameEn', 'serviceNameVi',
                'description', 'category', 'basePrice', 'currency', 'unit', 'isActive'
            ]);

            $response = $this->servicesService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'services',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /services', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a service.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'serviceCode' => 'sometimes|required|string|max:50',
            'serviceName' => 'sometimes|required|string|max:255',
            'serviceNameEn' => 'nullable|string|max:255',
            'serviceNameVi' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:1000',
            'category' => 'nullable|string|max:100',
            'basePrice' => 'sometimes|required|numeric|min:0',
            'currency' => 'nullable|string|size:3',
            'unit' => 'nullable|string|max:50',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->servicesService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'serviceCode', 'serviceName', 'serviceNameEn', 'serviceNameVi',
                'description', 'category', 'basePrice', 'currency', 'unit', 'isActive'
            ]);

            $response = $this->servicesService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'services',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /services/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete a service.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->servicesService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $this->servicesService->delete($id, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'services',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /services/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
