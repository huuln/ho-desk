<?php

namespace Database\Seeders;

use App\Models\SystemSetting;
use Illuminate\Database\Seeder;

class SystemSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            [
                'key' => 'app.name',
                'value_json' => 'HO Desk',
            ],
            [
                'key' => 'app.timezone',
                'value_json' => 'Asia/Ho_Chi_Minh',
            ],
            [
                'key' => 'app.default_currency',
                'value_json' => 'VND',
            ],
            [
                'key' => 'app.default_language',
                'value_json' => 'vi',
            ],
            [
                'key' => 'booking.default_check_in_time',
                'value_json' => '14:00',
            ],
            [
                'key' => 'booking.default_check_out_time',
                'value_json' => '12:00',
            ],
            [
                'key' => 'pagination.default_limit',
                'value_json' => 20,
            ],
            [
                'key' => 'pagination.max_limit',
                'value_json' => 100,
            ],
            [
                'key' => 'ebot.sync_enabled',
                'value_json' => true,
            ],
            [
                'key' => 'ebot.webhook_enabled',
                'value_json' => false,
            ],
        ];

        foreach ($settings as $setting) {
            SystemSetting::updateOrCreate(
                ['key' => $setting['key']],
                ['value_json' => $setting['value_json']]
            );
        }
    }
}
