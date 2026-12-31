<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AgenceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DestinationController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\PackageController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\QuoteController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\SupplierController;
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
    | Clients : lecture pour tous les rôles, écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/clients', [ClientController::class, 'index']);
        Route::get('/clients/stats', [ClientController::class, 'stats']);
        Route::get('/clients/{client}', [ClientController::class, 'show']);
        Route::post('/clients/import/preview', [ClientController::class, 'importPreview']);
        Route::post('/clients/import', [ClientController::class, 'importCommit']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/clients', [ClientController::class, 'store']);
        Route::put('/clients/{client}', [ClientController::class, 'update']);
        Route::patch('/clients/{client}', [ClientController::class, 'update']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/clients/{client}', [ClientController::class, 'destroy']);
    });

    /*
    | Leads (pipeline) : lecture pour tous, écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/leads', [LeadController::class, 'index']);
        Route::get('/leads/stats', [LeadController::class, 'stats']);
        Route::get('/leads/{lead}', [LeadController::class, 'show']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/leads', [LeadController::class, 'store']);
        Route::put('/leads/{lead}', [LeadController::class, 'update']);
        Route::patch('/leads/{lead}', [LeadController::class, 'update']);
        Route::post('/leads/{lead}/stage', [LeadController::class, 'moveStage']);
        Route::post('/leads/{lead}/convert', [LeadController::class, 'convert']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/leads/{lead}', [LeadController::class, 'destroy']);
    });

    /*
    | Catalogues (destinations, fournisseurs, packages) : lecture pour tous,
    | écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::apiResource('destinations', DestinationController::class)->only(['index', 'show']);
        Route::apiResource('suppliers', SupplierController::class)->only(['index', 'show']);
        Route::apiResource('packages', PackageController::class)->only(['index', 'show']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('destinations', [DestinationController::class, 'store']);
        Route::put('destinations/{destination}', [DestinationController::class, 'update']);
        Route::patch('destinations/{destination}', [DestinationController::class, 'update']);
        Route::delete('destinations/{destination}', [DestinationController::class, 'destroy']);

        Route::post('suppliers', [SupplierController::class, 'store']);
        Route::put('suppliers/{supplier}', [SupplierController::class, 'update']);
        Route::patch('suppliers/{supplier}', [SupplierController::class, 'update']);
        Route::delete('suppliers/{supplier}', [SupplierController::class, 'destroy']);

        Route::post('packages', [PackageController::class, 'store']);
        Route::put('packages/{package}', [PackageController::class, 'update']);
        Route::patch('packages/{package}', [PackageController::class, 'update']);
        Route::delete('packages/{package}', [PackageController::class, 'destroy']);
    });

    /*
    | Devis : lecture pour tous, écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/quotes', [QuoteController::class, 'index']);
        Route::get('/quotes/stats', [QuoteController::class, 'stats']);
        Route::get('/quotes/{quote}', [QuoteController::class, 'show']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/quotes', [QuoteController::class, 'store']);
        Route::put('/quotes/{quote}', [QuoteController::class, 'update']);
        Route::patch('/quotes/{quote}', [QuoteController::class, 'update']);
        Route::post('/quotes/{quote}/status', [QuoteController::class, 'updateStatus']);
        Route::post('/quotes/{quote}/convert', [QuoteController::class, 'convertToInvoice']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/quotes/{quote}', [QuoteController::class, 'destroy']);
    });

    /*
    | Factures : lecture pour tous, écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/invoices', [InvoiceController::class, 'index']);
        Route::get('/invoices/stats', [InvoiceController::class, 'stats']);
        Route::get('/invoices/{invoice}', [InvoiceController::class, 'show']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/invoices', [InvoiceController::class, 'store']);
        Route::put('/invoices/{invoice}', [InvoiceController::class, 'update']);
        Route::patch('/invoices/{invoice}', [InvoiceController::class, 'update']);
        Route::post('/invoices/{invoice}/status', [InvoiceController::class, 'updateStatus']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/invoices/{invoice}', [InvoiceController::class, 'destroy']);
    });

    /*
    | Réservations : lecture pour tous, écriture pour admin/manager/agent
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/reservations', [ReservationController::class, 'index']);
        Route::get('/reservations/stats', [ReservationController::class, 'stats']);
        Route::get('/reservations/{reservation}', [ReservationController::class, 'show']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/reservations', [ReservationController::class, 'store']);
        Route::put('/reservations/{reservation}', [ReservationController::class, 'update']);
        Route::patch('/reservations/{reservation}', [ReservationController::class, 'update']);
        Route::post('/reservations/{reservation}/status', [ReservationController::class, 'updateStatus']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/reservations/{reservation}', [ReservationController::class, 'destroy']);
    });

    /*
    | Paiements (polymorphes : facture ou réservation)
    */
    Route::middleware('role:superadmin,admin,manager,agent,readonly')->group(function () {
        Route::get('/payments', [PaymentController::class, 'index']);
    });

    Route::middleware('role:superadmin,admin,manager,agent')->group(function () {
        Route::post('/payments', [PaymentController::class, 'store']);
    });

    Route::middleware('role:superadmin,admin,manager')->group(function () {
        Route::delete('/payments/{payment}', [PaymentController::class, 'destroy']);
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
