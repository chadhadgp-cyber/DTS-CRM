<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AgenceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentification (publique)
|--------------------------------------------------------------------------
*/
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Routes protégées (token Sanctum requis)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    /*
    | Consultation des utilisateurs : tous les rôles.
    | Un non-superadmin ne voit que les utilisateurs de sa propre agence.
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::get('/users/{user}', [UserController::class, 'show']);
    });

    /*
    | Journal d'activité : tous les rôles (scopé à l'agence pour les non-superadmin)
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });

    /*
    | Agences : lecture pour tous les rôles (scopée à sa propre agence)
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/agences', [AgenceController::class, 'index']);
        Route::get('/agences/{agence}', [AgenceController::class, 'show']);
    });

    /*
    | Gestion des utilisateurs : superadmin, admin
    | (un non-superadmin est limité à sa propre agence)
    */
    Route::middleware('role:superadmin,admin')->group(function () {
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::patch('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
    });

    /*
    | Création/suppression d'agences : superadmin uniquement
    */
    Route::middleware('role:superadmin')->group(function () {
        Route::post('/agences', [AgenceController::class, 'store']);
        Route::delete('/agences/{agence}', [AgenceController::class, 'destroy']);
    });

    /*
    | Modification d'agence : superadmin, admin (limité à sa propre agence)
    */
    Route::middleware('role:superadmin,admin')->group(function () {
        Route::post('/agences/{agence}/logo', [AgenceController::class, 'uploadLogo']);
        Route::put('/agences/{agence}', [AgenceController::class, 'update']);
        Route::patch('/agences/{agence}', [AgenceController::class, 'update']);
    });
});
