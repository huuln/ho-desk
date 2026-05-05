<?php

namespace App\Providers;

use App\Integrations\Ebot\EbotApiClient;
use App\Services\BookingsService;
use App\Services\CustomersService;
use App\Services\DashboardService;
use App\Services\FaqsService;
use App\Services\HotelsService;
use App\Services\RoomsService;
use App\Services\RoomTypesService;
use App\Services\ServicesService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register EbotApiClient as singleton
        $this->app->singleton(EbotApiClient::class, function ($app) {
            return new EbotApiClient();
        });

        // Register services
        $this->app->singleton(HotelsService::class, function ($app) {
            return new HotelsService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(BookingsService::class, function ($app) {
            return new BookingsService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(CustomersService::class, function ($app) {
            return new CustomersService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(RoomsService::class, function ($app) {
            return new RoomsService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(RoomTypesService::class, function ($app) {
            return new RoomTypesService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(ServicesService::class, function ($app) {
            return new ServicesService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(FaqsService::class, function ($app) {
            return new FaqsService($app->make(EbotApiClient::class));
        });

        $this->app->singleton(DashboardService::class, function ($app) {
            return new DashboardService(
                $app->make(EbotApiClient::class),
                $app->make(HotelsService::class),
                $app->make(BookingsService::class),
                $app->make(CustomersService::class),
                $app->make(RoomsService::class)
            );
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
