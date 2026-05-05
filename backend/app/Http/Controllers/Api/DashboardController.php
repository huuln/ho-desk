<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    protected DashboardService $dashboardService;

    public function __construct(DashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

    /**
     * Get dashboard summary.
     */
    public function summary(Request $request): JsonResponse
    {
        $hotelId = $this->getHotelId($request);
        $summary = $this->dashboardService->getSummary($hotelId);

        return $this->success($summary);
    }
}
