<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Seed the four predefined roles idempotently.
        $roles = [
            ['name' => 'Creator', 'slug' => 'creator', 'description' => 'Creates and submits content.'],
            ['name' => 'Editor', 'slug' => 'editor', 'description' => 'Reviews and advances content in production.'],
            ['name' => 'Approver', 'slug' => 'approver', 'description' => 'Approves content for publication.'],
            ['name' => 'Administrator', 'slug' => 'administrator', 'description' => 'Manages users, roles, and workspace access.'],
        ];

        foreach ($roles as $role) {
            DB::table('roles')->insertOrIgnore([
                'name' => $role['name'],
                'slug' => $role['slug'],
                'description' => $role['description'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Bootstrap initial administrator if none exists.
        // Lock the users table to prevent concurrent registrations from both
        // becoming initial administrator.
        DB::transaction(function () {
            $existingAdmin = DB::table('role_user')
                ->join('roles', 'role_user.role_id', '=', 'roles.id')
                ->where('roles.slug', 'administrator')
                ->exists();

            if (! $existingAdmin) {
                $firstUser = DB::table('users')
                    ->orderBy('created_at', 'asc')
                    ->orderBy('id', 'asc')
                    ->lockForUpdate()
                    ->first();

                if ($firstUser) {
                    $creatorRole = DB::table('roles')->where('slug', 'creator')->first();
                    $adminRole = DB::table('roles')->where('slug', 'administrator')->first();

                    $now = now();

                    foreach ([$creatorRole, $adminRole] as $role) {
                        DB::table('role_user')->insertOrIgnore([
                            'user_id' => $firstUser->id,
                            'role_id' => $role->id,
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);
                    }
                }
            }
        });
    }

    public function down(): void
    {
        // Do not drop role assignments on rollback to preserve existing data.
    }
};
