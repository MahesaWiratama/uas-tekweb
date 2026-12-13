<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BorrowingController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\EquipmentController;
use Illuminate\Support\Facades\Route;

// ==========================================
// IMPORT CONTROLLER NANDA (AI & File Upload)
// ==========================================
use App\Http\Controllers\Api\AIController;
use App\Http\Controllers\Api\FileUploadController;

// ==========================================
// ROUTE NANDA (AI & Upload)
// ==========================================
Route::post('/ai/recommend', [AIController::class, 'recommend']);
Route::post('/upload/foto-alat', [FileUploadController::class, 'uploadFotoAlat']);
Route::post('/upload/berkas', [FileUploadController::class, 'uploadBerkas']);

// ==========================================
// ROUTE OOMEN (Auth, Katalog, Transaksi)
// ==========================================
// Public Authentication Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public Catalog & Category Routes
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{category}', [CategoryController::class, 'show']);
Route::get('/categories/{category}/equipments', [CategoryController::class, 'equipments']);
Route::get('/equipments', [EquipmentController::class, 'index']);
Route::get('/equipments/{equipment}', [EquipmentController::class, 'show']);

// Authenticated Routes (Mahasiswa & Laboran)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/profile', [AuthController::class, 'profile']);

    // Borrowing Core (User)
    Route::get('/borrowings/my', [BorrowingController::class, 'myBorrowings']);
    Route::post('/borrowings', [BorrowingController::class, 'store']);
    Route::get('/borrowings/{borrowing}', [BorrowingController::class, 'show']);

    // Admin / Laboran Only Routes
    Route::middleware('role:laboran')->group(function () {
        // Dashboard Stats
        Route::get('/dashboard/stats', [BorrowingController::class, 'stats']);

        // Category Management
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::patch('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

        // Equipment Management
        Route::post('/equipments', [EquipmentController::class, 'store']);
        Route::put('/equipments/{equipment}', [EquipmentController::class, 'update']);
        Route::patch('/equipments/{equipment}', [EquipmentController::class, 'update']);
        Route::delete('/equipments/{equipment}', [EquipmentController::class, 'destroy']);

        // Borrowing Verification & Approval
        Route::get('/borrowings', [BorrowingController::class, 'index']);
        Route::get('/returns', [BorrowingController::class, 'returns']);
        Route::match(['patch', 'post'], '/borrowings/{borrowing}/status', [BorrowingController::class, 'updateStatus']);
    });
});