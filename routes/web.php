<?php

use App\Http\Controllers\ContentStudioController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check() ? redirect('/dashboard') : redirect('/login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::get('/content-studio', [ContentStudioController::class, 'index'])
        ->name('content-studio.index');

    Route::get('/content-studio/create', [ContentStudioController::class, 'create'])
        ->name('content-studio.create');

    Route::post('/content-studio', [ContentStudioController::class, 'store'])
        ->name('content-studio.store');

    Route::get('/content-studio/{contentItem}', [ContentStudioController::class, 'show'])
        ->name('content-studio.show');

    Route::get('/content-studio/{contentItem}/edit', [ContentStudioController::class, 'edit'])
        ->name('content-studio.edit');

    Route::put('/content-studio/{contentItem}', [ContentStudioController::class, 'update'])
        ->name('content-studio.update');

    Route::delete('/content-studio/{contentItem}', [ContentStudioController::class, 'destroy'])
        ->name('content-studio.destroy');

    Route::patch('/content-studio/{contentItem}/submit-to-production', [ContentStudioController::class, 'submitToProduction'])
        ->name('content-studio.submit-to-production');

    Route::patch('/content-studio/{contentItem}/submit-for-review', [ContentStudioController::class, 'submitForReview'])
        ->name('content-studio.submit-for-review');

    Route::patch('/content-studio/{contentItem}/approve', [ContentStudioController::class, 'approve'])
        ->name('content-studio.approve');

    Route::patch('/content-studio/{contentItem}/request-revisions', [ContentStudioController::class, 'requestRevisions'])
        ->name('content-studio.request-revisions');

    Route::patch('/content-studio/{contentItem}/publish', [ContentStudioController::class, 'publish'])
        ->name('content-studio.publish');

    Route::get('/team', [TeamController::class, 'index'])
        ->name('team.index');

    Route::patch('/team/{user}', [TeamController::class, 'update'])
        ->name('team.update');
});

require __DIR__.'/settings.php';