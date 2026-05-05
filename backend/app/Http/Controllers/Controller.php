<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;

abstract class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;

    /**
     * Return a success JSON response.
     */
    protected function success(mixed $data = null, int $status = 200, ?array $meta = null): \Illuminate\Http\JsonResponse
    {
        $response = [
            'success' => true,
            'data' => $data,
        ];

        if ($meta) {
            $response['meta'] = $meta;
        }

        return response()->json($response, $status);
    }

    /**
     * Return an error JSON response.
     */
    protected function error(string $message, string $code = 'ERROR', int $status = 400, ?array $details = null): \Illuminate\Http\JsonResponse
    {
        $error = [
            'code' => $code,
            'message' => $message,
        ];

        if ($details) {
            $error['details'] = $details;
        }

        return response()->json([
            'success' => false,
            'error' => $error,
        ], $status);
    }

    /**
     * Get hotel ID from request.
     */
    protected function getHotelId(\Illuminate\Http\Request $request): ?int
    {
        $hotelId = $request->query('hotelId') ?? $request->header('X-Hotel-Id');
        return $hotelId ? (int) $hotelId : null;
    }
}
