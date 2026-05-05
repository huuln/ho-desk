<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Super Admin - All permissions
        $superAdmin = Role::updateOrCreate(
            ['name' => 'Super Admin'],
            ['description' => 'Full system access with all permissions']
        );
        $superAdmin->permissions()->sync(Permission::pluck('id'));

        // HO Operator - Operations permissions
        $hoOperator = Role::updateOrCreate(
            ['name' => 'HO Operator'],
            ['description' => 'Head Office operator with operational access']
        );
        $hoOperatorPermissions = Permission::whereIn('name', [
            'dashboard.view',
            'hotels.read',
            'bookings.read',
            'bookings.action',
            'customers.read',
            'customers.write',
            'customers.verify',
            'rooms.read',
            'rooms.status',
            'room_types.read',
            'services.read',
            'faqs.read',
        ])->pluck('id');
        $hoOperator->permissions()->sync($hoOperatorPermissions);

        // Hotel Admin - Hotel-specific admin
        $hotelAdmin = Role::updateOrCreate(
            ['name' => 'Hotel Admin'],
            ['description' => 'Hotel administrator with full hotel access']
        );
        $hotelAdminPermissions = Permission::whereIn('name', [
            'dashboard.view',
            'hotels.read',
            'bookings.read',
            'bookings.action',
            'customers.read',
            'customers.write',
            'customers.verify',
            'rooms.read',
            'rooms.write',
            'rooms.status',
            'room_types.read',
            'room_types.write',
            'services.read',
            'services.write',
            'faqs.read',
            'faqs.write',
            'faqs.sort',
        ])->pluck('id');
        $hotelAdmin->permissions()->sync($hotelAdminPermissions);

        // Read-only - View only access
        $readOnly = Role::updateOrCreate(
            ['name' => 'Read-only'],
            ['description' => 'Read-only access to view data']
        );
        $readOnlyPermissions = Permission::whereIn('name', [
            'dashboard.view',
            'hotels.read',
            'bookings.read',
            'customers.read',
            'rooms.read',
            'room_types.read',
            'services.read',
            'faqs.read',
        ])->pluck('id');
        $readOnly->permissions()->sync($readOnlyPermissions);
    }
}
