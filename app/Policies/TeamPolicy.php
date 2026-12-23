<?php

namespace App\Policies;

use App\Models\User;

class TeamPolicy
{
    /**
     * Determine whether the user can manage roles.
     */
    public function manageRoles(User $user): bool
    {
        return $user->hasRole('administrator');
    }
}
