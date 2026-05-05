<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            // Dashboard
            ['name' => 'dashboard.view', 'description' => 'View dashboard', 'group' => 'Dashboard'],

            // Hotels
            ['name' => 'hotels.read', 'description' => 'View hotels', 'group' => 'Hotels'],
            ['name' => 'hotels.write', 'description' => 'Create and update hotels', 'group' => 'Hotels'],
            ['name' => 'hotels.delete', 'description' => 'Delete hotels', 'group' => 'Hotels'],

            // Bookings
            ['name' => 'bookings.read', 'description' => 'View bookings', 'group' => 'Bookings'],
            ['name' => 'bookings.action', 'description' => 'Perform booking actions (check-in, check-out, cancel)', 'group' => 'Bookings'],

            // Customers
            ['name' => 'customers.read', 'description' => 'View customers', 'group' => 'Customers'],
            ['name' => 'customers.write', 'description' => 'Create and update customers', 'group' => 'Customers'],
            ['name' => 'customers.verify', 'description' => 'Verify customer ID', 'group' => 'Customers'],

            // Rooms
            ['name' => 'rooms.read', 'description' => 'View rooms', 'group' => 'Rooms'],
            ['name' => 'rooms.write', 'description' => 'Create and update rooms', 'group' => 'Rooms'],
            ['name' => 'rooms.status', 'description' => 'Update room status', 'group' => 'Rooms'],

            // Room Types
            ['name' => 'room_types.read', 'description' => 'View room types', 'group' => 'Room Types'],
            ['name' => 'room_types.write', 'description' => 'Create and update room types', 'group' => 'Room Types'],
            ['name' => 'room_types.delete', 'description' => 'Delete room types', 'group' => 'Room Types'],

            // Services
            ['name' => 'services.read', 'description' => 'View services', 'group' => 'Services'],
            ['name' => 'services.write', 'description' => 'Create and update services', 'group' => 'Services'],
            ['name' => 'services.delete', 'description' => 'Delete services', 'group' => 'Services'],

            // FAQs
            ['name' => 'faqs.read', 'description' => 'View FAQs', 'group' => 'FAQs'],
            ['name' => 'faqs.write', 'description' => 'Create and update FAQs', 'group' => 'FAQs'],
            ['name' => 'faqs.delete', 'description' => 'Delete FAQs', 'group' => 'FAQs'],
            ['name' => 'faqs.sort', 'description' => 'Sort FAQs order', 'group' => 'FAQs'],

            // OA Channels (Official Account / Messaging Channels)
            ['name' => 'oa_channels.read', 'description' => 'View OA channels and mappings', 'group' => 'OA Channels'],
            ['name' => 'oa_channels.write', 'description' => 'Create and update OA channels', 'group' => 'OA Channels'],
            ['name' => 'oa_channels.delete', 'description' => 'Delete OA channels', 'group' => 'OA Channels'],
            ['name' => 'oa_channels.mapping', 'description' => 'Manage hotel-OA mappings', 'group' => 'OA Channels'],

            // System
            ['name' => 'system.manage', 'description' => 'Manage system settings', 'group' => 'System'],

            // Audit
            ['name' => 'audit.read', 'description' => 'View audit logs', 'group' => 'Audit'],

            // Users & Roles (for Super Admin)
            ['name' => 'users.read', 'description' => 'View users', 'group' => 'Users'],
            ['name' => 'users.write', 'description' => 'Create and update users', 'group' => 'Users'],
            ['name' => 'users.delete', 'description' => 'Delete users', 'group' => 'Users'],
            ['name' => 'roles.read', 'description' => 'View roles', 'group' => 'Roles'],
            ['name' => 'roles.write', 'description' => 'Create and update roles', 'group' => 'Roles'],
            ['name' => 'roles.delete', 'description' => 'Delete roles', 'group' => 'Roles'],
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(
                ['name' => $permission['name']],
                $permission
            );
        }
    }
}
