<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    /**
     * Display the Team & Permissions page.
     */
    public function index(Request $request): Response
    {
        $this->authorize('manageRoles', $request->user());

        $users = User::with('roles')->orderBy('name')->get();

        $roles = Role::orderBy('name')->get();

        return Inertia::render('team/index', [
            'users' => $users,
            'roles' => $roles,
        ]);
    }

    /**
     * Update roles assigned to a user.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $this->authorize('manageRoles', $request->user());

        $validated = $request->validate([
            'roles' => ['required', 'array'],
            'roles.*' => ['required', 'string', 'in:creator,editor,approver,administrator'],
        ]);

        $requestedSlugs = $validated['roles'];
        $currentSlugs = $user->roles->pluck('slug')->all();

        // Protect against removing the last administrator.
        if ($user->hasRole('administrator') && ! in_array('administrator', $requestedSlugs, true)) {
            $adminCount = User::whereHas('roles', function ($query) {
                $query->where('slug', 'administrator');
            })->count();

            if ($adminCount <= 1) {
                $exception = ValidationException::withMessages([
                    'roles' => 'Cannot remove the last administrator.',
                ]);
                $exception->redirectTo = route('team.index');

                throw $exception;
            }
        }

        $rolesToAttach = [];
        $rolesToDetach = [];

        foreach ($requestedSlugs as $slug) {
            if (! in_array($slug, $currentSlugs, true)) {
                $role = Role::where('slug', $slug)->first();
                if ($role) {
                    $rolesToAttach[] = $role->id;
                }
            }
        }

        foreach ($currentSlugs as $slug) {
            if (! in_array($slug, $requestedSlugs, true)) {
                $role = Role::where('slug', $slug)->first();
                if ($role) {
                    $rolesToDetach[] = $role->id;
                }
            }
        }

        if (! empty($rolesToAttach)) {
            $user->roles()->attach($rolesToAttach);
        }

        if (! empty($rolesToDetach)) {
            $user->roles()->detach($rolesToDetach);
        }

        return redirect()->route('team.index')->with('toast', [
            'type' => 'success',
            'message' => __('Roles updated.'),
        ]);
    }
}
