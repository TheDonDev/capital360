<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
        ])->validate();

        return DB::transaction(function () use ($input): User {
            // Lock the roles table to prevent concurrent registrations from both
            // becoming the initial administrator.
            $existingAdmin = DB::table('role_user')
                ->join('roles', 'role_user.role_id', '=', 'roles.id')
                ->where('roles.slug', 'administrator')
                ->exists();

            $user = User::create([
                'name' => $input['name'],
                'email' => $input['email'],
                'password' => $input['password'],
            ]);

            // Every new user receives the Creator role by default.
            $creatorRole = Role::where('slug', 'creator')->first();
            if ($creatorRole) {
                $user->roles()->attach($creatorRole->id);
            }

            // If no administrator exists, this registration becomes the initial
            // administrator (also holds Creator so they can continue creating).
            if (! $existingAdmin) {
                $adminRole = Role::where('slug', 'administrator')->first();
                if ($adminRole) {
                    $user->roles()->attach($adminRole->id);
                }
            }

            return $user->fresh('roles');
        });
    }
}
