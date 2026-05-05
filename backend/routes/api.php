<?php

use App\Http\Controllers\Api\AuditLogsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingsController;
use App\Http\Controllers\Api\CustomersController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FaqsController;
use App\Http\Controllers\Api\HotelsController;
use App\Http\Controllers\Api\OaChannelsController;
use App\Http\Controllers\Api\RoomsController;
use App\Http\Controllers\Api\RoomTypesController;
use App\Http\Controllers\Api\ServicesController;
use App\Http\Controllers\Api\SystemSettingsController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Health check
Route::get('/health', function () {
    return response()->json(['status' => 'ok', 'timestamp' => now()->toIso8601String()]);
});

// Auth routes (public)
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
});

// Protected routes
Route::middleware(['auth:sanctum'])->group(function () {
    // Auth
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });

    // Admin routes
    Route::prefix('admin')->group(function () {
        // Dashboard
        Route::get('/dashboard/summary', [DashboardController::class, 'summary'])
            ->middleware('can:dashboard.view');

        // Hotels
        Route::prefix('hotels')->group(function () {
            Route::get('/', [HotelsController::class, 'index'])
                ->middleware('can:hotels.read');
            Route::post('/', [HotelsController::class, 'store'])
                ->middleware('can:hotels.write');
            Route::get('/{id}', [HotelsController::class, 'show'])
                ->middleware('can:hotels.read');
            Route::put('/{id}', [HotelsController::class, 'update'])
                ->middleware('can:hotels.write');
            Route::patch('/{id}/status', [HotelsController::class, 'updateStatus'])
                ->middleware('can:hotels.write');
            Route::delete('/{id}', [HotelsController::class, 'destroy'])
                ->middleware('can:hotels.delete');
        });

        // Bookings
        Route::prefix('bookings')->group(function () {
            Route::get('/', [BookingsController::class, 'index'])
                ->middleware('can:bookings.read');
            Route::get('/{id}', [BookingsController::class, 'show'])
                ->middleware('can:bookings.read');
            Route::post('/{id}/cancel', [BookingsController::class, 'cancel'])
                ->middleware('can:bookings.action');
            Route::post('/{id}/check-in', [BookingsController::class, 'checkIn'])
                ->middleware('can:bookings.action');
            Route::post('/{id}/check-out', [BookingsController::class, 'checkOut'])
                ->middleware('can:bookings.action');
        });

        // Customers
        Route::prefix('customers')->group(function () {
            Route::get('/', [CustomersController::class, 'index'])
                ->middleware('can:customers.read');
            Route::post('/', [CustomersController::class, 'store'])
                ->middleware('can:customers.write');
            Route::get('/{id}', [CustomersController::class, 'show'])
                ->middleware('can:customers.read');
            Route::put('/{id}', [CustomersController::class, 'update'])
                ->middleware('can:customers.write');
            Route::post('/{id}/verify-id', [CustomersController::class, 'verifyId'])
                ->middleware('can:customers.verify');
            Route::get('/{id}/bookings', [CustomersController::class, 'bookings'])
                ->middleware('can:customers.read');
        });

        // Rooms
        Route::prefix('rooms')->group(function () {
            Route::get('/', [RoomsController::class, 'index'])
                ->middleware('can:rooms.read');
            Route::get('/by-floor', [RoomsController::class, 'byFloor'])
                ->middleware('can:rooms.read');
            Route::post('/', [RoomsController::class, 'store'])
                ->middleware('can:rooms.write');
            Route::get('/{id}', [RoomsController::class, 'show'])
                ->middleware('can:rooms.read');
            Route::put('/{id}', [RoomsController::class, 'update'])
                ->middleware('can:rooms.write');
            Route::patch('/{id}/status', [RoomsController::class, 'updateStatus'])
                ->middleware('can:rooms.status');
            Route::delete('/{id}', [RoomsController::class, 'destroy'])
                ->middleware('can:rooms.write');
        });

        // Room Types
        Route::prefix('room-types')->group(function () {
            Route::get('/', [RoomTypesController::class, 'index'])
                ->middleware('can:room_types.read');
            Route::post('/', [RoomTypesController::class, 'store'])
                ->middleware('can:room_types.write');
            Route::get('/{id}', [RoomTypesController::class, 'show'])
                ->middleware('can:room_types.read');
            Route::put('/{id}', [RoomTypesController::class, 'update'])
                ->middleware('can:room_types.write');
            Route::delete('/{id}', [RoomTypesController::class, 'destroy'])
                ->middleware('can:room_types.delete');
        });

        // Services
        Route::prefix('services')->group(function () {
            Route::get('/', [ServicesController::class, 'index'])
                ->middleware('can:services.read');
            Route::post('/', [ServicesController::class, 'store'])
                ->middleware('can:services.write');
            Route::get('/{id}', [ServicesController::class, 'show'])
                ->middleware('can:services.read');
            Route::put('/{id}', [ServicesController::class, 'update'])
                ->middleware('can:services.write');
            Route::delete('/{id}', [ServicesController::class, 'destroy'])
                ->middleware('can:services.delete');
        });

        // FAQs
        Route::prefix('faqs')->group(function () {
            Route::get('/', [FaqsController::class, 'index'])
                ->middleware('can:faqs.read');
            Route::post('/', [FaqsController::class, 'store'])
                ->middleware('can:faqs.write');
            Route::patch('/sort-order', [FaqsController::class, 'sortOrder'])
                ->middleware('can:faqs.sort');
            Route::get('/{id}', [FaqsController::class, 'show'])
                ->middleware('can:faqs.read');
            Route::put('/{id}', [FaqsController::class, 'update'])
                ->middleware('can:faqs.write');
            Route::delete('/{id}', [FaqsController::class, 'destroy'])
                ->middleware('can:faqs.delete');
        });

        // Audit Logs
        Route::prefix('audit-logs')->group(function () {
            Route::get('/', [AuditLogsController::class, 'index'])
                ->middleware('can:audit.read');
            Route::get('/filters', [AuditLogsController::class, 'filters'])
                ->middleware('can:audit.read');
            Route::get('/{id}', [AuditLogsController::class, 'show'])
                ->middleware('can:audit.read');
        });

        // System Settings
        Route::prefix('system-settings')->group(function () {
            Route::get('/', [SystemSettingsController::class, 'index'])
                ->middleware('can:system.manage');
            Route::put('/{key}', [SystemSettingsController::class, 'update'])
                ->middleware('can:system.manage');

            // Integration Connections
            Route::get('/connections', [SystemSettingsController::class, 'connections'])
                ->middleware('can:system.manage');
            Route::post('/connections', [SystemSettingsController::class, 'createConnection'])
                ->middleware('can:system.manage');
            Route::put('/connections/{id}', [SystemSettingsController::class, 'updateConnection'])
                ->middleware('can:system.manage');
            Route::delete('/connections/{id}', [SystemSettingsController::class, 'deleteConnection'])
                ->middleware('can:system.manage');
        });

        // OA Channels - Official Account / Channel Management
        Route::prefix('oa')->group(function () {
            // OA Channel CRUD
            Route::prefix('channels')->group(function () {
                Route::get('/', [OaChannelsController::class, 'index'])
                    ->middleware('can:oa_channels.read');
                Route::post('/', [OaChannelsController::class, 'store'])
                    ->middleware('can:oa_channels.write');
                Route::get('/{id}', [OaChannelsController::class, 'show'])
                    ->middleware('can:oa_channels.read');
                Route::put('/{id}', [OaChannelsController::class, 'update'])
                    ->middleware('can:oa_channels.write');
                Route::patch('/{id}/status', [OaChannelsController::class, 'toggleStatus'])
                    ->middleware('can:oa_channels.write');
                Route::delete('/{id}', [OaChannelsController::class, 'destroy'])
                    ->middleware('can:oa_channels.delete');

                // Hotel mappings for OA Channel
                Route::get('/{oaId}/hotels', [OaChannelsController::class, 'getHotels'])
                    ->middleware('can:oa_channels.read');
                Route::post('/{oaId}/hotels', [OaChannelsController::class, 'attachHotel'])
                    ->middleware('can:oa_channels.mapping');
                Route::patch('/{oaId}/hotels/{hotelId}', [OaChannelsController::class, 'updateHotelMapping'])
                    ->middleware('can:oa_channels.mapping');
                Route::patch('/{oaId}/hotels/{hotelId}/primary', [OaChannelsController::class, 'setDefaultHotel'])
                    ->middleware('can:oa_channels.mapping');
                Route::delete('/{oaId}/hotels/{hotelId}', [OaChannelsController::class, 'detachHotel'])
                    ->middleware('can:oa_channels.mapping');
            });

            // OA Channels by Hotel lookup
            Route::get('/hotels/{hotelId}/channels', [OaChannelsController::class, 'getOasByHotel'])
                ->middleware('can:oa_channels.read');
        });
    });
});
