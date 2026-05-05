<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Super Admin user
        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@hodesk.local'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('Admin@12345'),
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $superAdminRole = Role::where('name', 'Super Admin')->first();
        if ($superAdminRole) {
            $superAdmin->roles()->syncWithoutDetaching([$superAdminRole->id]);
        }

        // HO Operator user
        $hoOperator = User::updateOrCreate(
            ['email' => 'operator@hodesk.local'],
            [
                'name' => 'HO Operator',
                'password' => Hash::make('Operator@123'),
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $hoOperatorRole = Role::where('name', 'HO Operator')->first();
        if ($hoOperatorRole) {
            $hoOperator->roles()->syncWithoutDetaching([$hoOperatorRole->id]);
        }

        // Hotel Admin user
        $hotelAdmin = User::updateOrCreate(
            ['email' => 'hoteladmin@hodesk.local'],
            [
                'name' => 'Hotel Admin',
                'password' => Hash::make('Hotel@123'),
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $hotelAdminRole = Role::where('name', 'Hotel Admin')->first();
        if ($hotelAdminRole) {
            $hotelAdmin->roles()->syncWithoutDetaching([$hotelAdminRole->id]);
        }

        // Read-only user
        $readOnly = User::updateOrCreate(
            ['email' => 'viewer@hodesk.local'],
            [
                'name' => 'Viewer',
                'password' => Hash::make('Viewer@123'),
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );
        $readOnlyRole = Role::where('name', 'Read-only')->first();
        if ($readOnlyRole) {
            $readOnly->roles()->syncWithoutDetaching([$readOnlyRole->id]);
        }
    }
}
