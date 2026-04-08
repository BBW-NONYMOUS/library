<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = collect([
            'view dashboard',
            'view users', 'create users', 'update users', 'delete users',
            'view roles', 'create roles', 'update roles', 'delete roles',
            'view authors', 'create authors', 'update authors', 'delete authors',
            'view subjects', 'create subjects', 'update subjects', 'delete subjects',
            'view categories', 'create categories', 'update categories', 'delete categories',
            'view publishers', 'create publishers', 'update publishers', 'delete publishers',
            'view materials', 'create materials', 'update materials', 'delete materials',
            'view holdings', 'create holdings', 'update holdings', 'delete holdings',
            'view borrow transactions', 'create borrow transactions', 'update borrow transactions', 'return borrow transactions',
            'view reports',
            'view activity logs',
            'view settings', 'update settings',
        ])->map(fn (string $name) => Permission::firstOrCreate([
            'name' => $name,
            'guard_name' => 'web',
        ]));

        $administrator = Role::firstOrCreate(['name' => 'Administrator', 'guard_name' => 'web']);
        $administrator->syncPermissions($permissions);

        $librarian = Role::firstOrCreate(['name' => 'Librarian', 'guard_name' => 'web']);
        $librarian->syncPermissions($permissions->whereIn('name', [
            'view dashboard',
            'view authors', 'create authors', 'update authors', 'delete authors',
            'view subjects', 'create subjects', 'update subjects', 'delete subjects',
            'view categories', 'create categories', 'update categories', 'delete categories',
            'view publishers', 'create publishers', 'update publishers', 'delete publishers',
            'view materials', 'create materials', 'update materials', 'delete materials',
            'view holdings', 'create holdings', 'update holdings', 'delete holdings',
            'view borrow transactions', 'create borrow transactions', 'update borrow transactions', 'return borrow transactions',
            'view reports',
        ]));

        $staff = Role::firstOrCreate(['name' => 'Staff', 'guard_name' => 'web']);
        $staff->syncPermissions($permissions->whereIn('name', [
            'view dashboard',
            'view materials',
            'view holdings',
            'view borrow transactions', 'create borrow transactions', 'update borrow transactions', 'return borrow transactions',
            'view reports',
        ]));

        $student = Role::firstOrCreate(['name' => 'Student', 'guard_name' => 'web']);
        $student->syncPermissions([]);

        $accounts = [
            ['first_name' => 'System', 'last_name' => 'Administrator', 'email' => 'admin@library.local', 'role' => 'Administrator'],
            ['first_name' => 'Lead', 'last_name' => 'Librarian', 'email' => 'librarian@library.local', 'role' => 'Librarian'],
            ['first_name' => 'Circulation', 'last_name' => 'Staff', 'email' => 'staff@library.local', 'role' => 'Staff'],
            ['first_name' => 'Sample', 'last_name' => 'Student', 'email' => 'student@library.local', 'role' => 'Student'],
        ];

        foreach ($accounts as $account) {
            $role = $account['role'];

            $user = User::firstOrCreate(
                ['email' => $account['email']],
                [
                    'first_name' => $account['first_name'],
                    'last_name' => $account['last_name'],
                    'password' => Hash::make('password'),
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]
            );

            $user->syncRoles([$role]);
        }
    }
}
