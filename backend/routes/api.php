<?php

use App\Http\Controllers\Api\AdminTicketController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatalogController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\FoodOrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\SeatGroupController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Middleware\AuthenticateApiToken;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);

    Route::get('event', [CatalogController::class, 'event']);
    Route::get('sessions/{programSession}', [CatalogController::class, 'session']);
    Route::get('sessions/{programSession}/seats', [CatalogController::class, 'seats']);
    Route::get('menu', [CatalogController::class, 'menu']);

    Route::get('seat-groups/{code}', [SeatGroupController::class, 'show']);
    Route::get('admin/food-orders', [AdminTicketController::class, 'pending']);
    Route::post('admin/tickets/{ticketId}/approve', [AdminTicketController::class, 'approveTicket']);
    Route::patch('admin/food-orders/{orderNumber}', [AdminTicketController::class, 'updateFoodStatus']);

    Route::middleware(AuthenticateApiToken::class)->group(function () {
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::patch('auth/profile', [AuthController::class, 'updateProfile']);

        Route::post('sessions/{programSession}/hold', [TicketController::class, 'hold']);
        Route::post('tickets/{ticket}/confirm-bot', [TicketController::class, 'confirmBot']);
        Route::post('tickets/{ticket}/checkout', [CheckoutController::class, 'create']);
        Route::post('tickets/{ticket}/deny-bot', [TicketController::class, 'denyByBot']);
        Route::get('tickets/mine', [TicketController::class, 'myTickets']);
        Route::get('tickets/{ticket}', [TicketController::class, 'show']);

        Route::post('sessions/{programSession}/seat-groups', [SeatGroupController::class, 'create']);
        Route::post('seat-groups/{code}/join', [SeatGroupController::class, 'joinHold']);

        Route::put('tickets/{ticket}/food-order', [FoodOrderController::class, 'upsert']);
        Route::post('food-orders', [FoodOrderController::class, 'standalone']);
        Route::get('food-orders/mine', [FoodOrderController::class, 'mine']);
        Route::get('food-orders/{foodOrder}', [FoodOrderController::class, 'show']);
        Route::post('food-orders/{foodOrder}/qris', [PaymentController::class, 'createQris']);
        Route::post('food-orders/{foodOrder}/cash', [PaymentController::class, 'requestCash']);
        Route::post('payments/{payment}/simulate-paid', [PaymentController::class, 'simulatePaid']);
    });
});
