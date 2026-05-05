<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\CustomersService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomersController extends Controller
{
    use AuditsActions;

    protected CustomersService $customersService;

    public function __construct(CustomersService $customersService)
    {
        $this->customersService = $customersService;
    }

    /**
     * List customers.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'customerCode', 'email', 'phone',
                'firstname', 'lastname', 'nationality', 'idVerified',
                'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->customersService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single customer.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->customersService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new customer.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'customerCode' => 'nullable|string|max:50',
            'firstname' => 'required|string|max:100',
            'lastname' => 'required|string|max:100',
            'email' => 'nullable|email',
            'phone' => 'nullable|string|max:50',
            'dateOfBirth' => 'nullable|date',
            'nationality' => 'nullable|string|max:100',
            'idType' => 'nullable|string|max:50',
            'idNumber' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'customerCode', 'firstname', 'lastname', 'email', 'phone',
                'dateOfBirth', 'nationality', 'idType', 'idNumber',
                'address', 'city', 'country', 'notes'
            ]);

            $response = $this->customersService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'customers',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /customers', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a customer.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'customerCode' => 'nullable|string|max:50',
            'firstname' => 'sometimes|required|string|max:100',
            'lastname' => 'sometimes|required|string|max:100',
            'email' => 'nullable|email',
            'phone' => 'nullable|string|max:50',
            'dateOfBirth' => 'nullable|date',
            'nationality' => 'nullable|string|max:100',
            'idType' => 'nullable|string|max:50',
            'idNumber' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->customersService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'customerCode', 'firstname', 'lastname', 'email', 'phone',
                'dateOfBirth', 'nationality', 'idType', 'idNumber',
                'address', 'city', 'country', 'notes'
            ]);

            $response = $this->customersService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'customers',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /customers/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Verify customer ID.
     */
    public function verifyId(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'idType' => 'required|string|max:50',
            'idNumber' => 'required|string|max:100',
            'idVerified' => 'required|boolean',
            'verificationNotes' => 'nullable|string|max:500',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->customersService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $payload = $request->only(['idType', 'idNumber', 'idVerified', 'verificationNotes']);
            $response = $this->customersService->verifyId($id, $payload, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'verify_id',
                'customers',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "POST /customers/{$id}/verify-id", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Get customer bookings.
     */
    public function bookings(Request $request, int $id): JsonResponse
    {
        try {
            $params = $request->only(['page', 'limit', 'sortBy', 'sortOrder']);
            $hotelId = $this->getHotelId($request);

            $response = $this->customersService->getBookings($id, $params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }
}
