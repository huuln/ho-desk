<?php

return [

    /*
    |--------------------------------------------------------------------------
    | eBot Platform API Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for connecting to the eBot Platform API.
    |
    */

    'base_url' => env('EBOT_API_BASE_URL', 'https://api.ebot.vn/api/v1'),

    'api_key' => env('EBOT_API_KEY'),

    'timeout' => (int) env('EBOT_API_TIMEOUT', 10),

    'retry' => (int) env('EBOT_API_RETRY', 2),

    'retry_delay' => (int) env('EBOT_API_RETRY_DELAY', 100), // milliseconds

    /*
    |--------------------------------------------------------------------------
    | Logging Configuration
    |--------------------------------------------------------------------------
    */
    'logging' => [
        'enabled' => env('EBOT_API_LOG_ENABLED', true),
        'channel' => env('EBOT_API_LOG_CHANNEL', 'stack'),
        'mask_token' => true,
    ],

];
