<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string|null $description
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\User> $users
 */
#[Fillable(['name', 'slug', 'description'])]
class Role extends Model
{
    /**
     * The predefined system roles.
     *
     * @var array<string, string>
     */
    public const ROLES = [
        'creator' => 'Creator',
        'editor' => 'Editor',
        'approver' => 'Approver',
        'administrator' => 'Administrator',
    ];

    /**
     * The users that have this role.
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'role_user');
    }
}
