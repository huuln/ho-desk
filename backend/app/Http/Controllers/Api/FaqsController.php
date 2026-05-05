<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\EbotApiException;
use App\Http\Controllers\Controller;
use App\Services\FaqsService;
use App\Traits\AuditsActions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqsController extends Controller
{
    use AuditsActions;

    protected FaqsService $faqsService;

    public function __construct(FaqsService $faqsService)
    {
        $this->faqsService = $faqsService;
    }

    /**
     * List FAQs.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $params = $request->only([
                'page', 'limit', 'search', 'category', 'isActive',
                'sortBy', 'sortOrder'
            ]);
            $hotelId = $this->getHotelId($request);

            $response = $this->faqsService->list($params, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Get a single FAQ.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);
            $response = $this->faqsService->get($id, $hotelId);

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Create a new FAQ.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'question' => 'required|string|max:500',
            'questionEn' => 'nullable|string|max:500',
            'questionVi' => 'nullable|string|max:500',
            'answer' => 'required|string|max:2000',
            'answerEn' => 'nullable|string|max:2000',
            'answerVi' => 'nullable|string|max:2000',
            'category' => 'nullable|string|max:100',
            'sortOrder' => 'nullable|integer|min:0',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $data = $request->only([
                'question', 'questionEn', 'questionVi',
                'answer', 'answerEn', 'answerVi',
                'category', 'sortOrder', 'isActive'
            ]);

            $response = $this->faqsService->create($data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'create',
                'faqs',
                $response['data']['id'] ?? null,
                null,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, 'POST /faqs', 201)
            );

            return $this->success($response['data'], 201);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Update a FAQ.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'question' => 'sometimes|required|string|max:500',
            'questionEn' => 'nullable|string|max:500',
            'questionVi' => 'nullable|string|max:500',
            'answer' => 'sometimes|required|string|max:2000',
            'answerEn' => 'nullable|string|max:2000',
            'answerVi' => 'nullable|string|max:2000',
            'category' => 'nullable|string|max:100',
            'sortOrder' => 'nullable|integer|min:0',
            'isActive' => 'nullable|boolean',
        ]);

        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->faqsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $data = $request->only([
                'question', 'questionEn', 'questionVi',
                'answer', 'answerEn', 'answerVi',
                'category', 'sortOrder', 'isActive'
            ]);

            $response = $this->faqsService->update($id, $data, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'update',
                'faqs',
                $id,
                $before,
                $response['data'] ?? null,
                $this->buildAuditMeta($request, "PUT /faqs/{$id}", 200)
            );

            return $this->success($response['data']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }

    /**
     * Delete a FAQ.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $hotelId = $this->getHotelId($request);

            // Get before state
            $beforeResponse = $this->faqsService->get($id, $hotelId);
            $before = $beforeResponse['data'] ?? null;

            $this->faqsService->delete($id, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'delete',
                'faqs',
                $id,
                $before,
                null,
                $this->buildAuditMeta($request, "DELETE /faqs/{$id}", 204)
            );

            return $this->success(null, 204);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode());
        }
    }

    /**
     * Bulk update sort order.
     */
    public function sortOrder(Request $request): JsonResponse
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|integer',
            'items.*.sortOrder' => 'required|integer|min:0',
        ]);

        try {
            $hotelId = $this->getHotelId($request);
            $items = $request->input('items');

            $response = $this->faqsService->bulkSortOrder($items, $hotelId);

            // Audit log
            $this->audit(
                $request,
                'sort_order',
                'faqs',
                null,
                null,
                ['items' => $items],
                $this->buildAuditMeta($request, 'PATCH /faqs/sort-order', 200)
            );

            return $this->success($response['data'] ?? ['message' => 'Sort order updated']);
        } catch (EbotApiException $e) {
            return $this->error($e->getMessage(), $e->getErrorCode(), $e->getCode(), $e->getDetails());
        }
    }
}
