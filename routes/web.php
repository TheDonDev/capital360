<?php

use App\Http\Controllers\ContentStudioController;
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
});

require __DIR__.'/settings.php';