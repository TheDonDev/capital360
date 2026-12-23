<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the four predefined roles idempotently.
     */
    public function run(): void
    {
        $roles = [
            ['name' => 'Creator', 'slug' => 'creator', 'description' => 'Creates and submits content.'],
            ['name' => 'Editor', 'slug' => 'editor', 'description' => 'Reviews and advances content in production.'],
            ['name' => 'Approver', 'slug' => 'approver', 'description' => 'Approves content for publication.'],
            ['name' => 'Administrator', 'slug' => 'administrator', 'description' => 'Manages users, roles, and workspace access.'],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(
                ['slug' => $role['slug']],
                [
                    'name' => $role['name'],
                    'description' => $role['description'],
                ]
            );
        }
    }
}
