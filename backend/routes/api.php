<?php

use App\Http\Controllers\Api\ArticuloController;
use App\Http\Controllers\Api\AuditoriaController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\EtiquetaController;
use Illuminate\Support\Facades\Route;

// Rutas publicas
Route::post('/login', [AuthController::class, 'login']);
Route::get('/categorias', [CategoriaController::class, 'index']);
Route::get('/etiquetas', [EtiquetaController::class, 'index']);
Route::get('/articulos', [ArticuloController::class, 'index']);
Route::get('/articulos/{articulo}', [ArticuloController::class, 'show']);

// Rutas protegidas con Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/mis-articulos', [ArticuloController::class, 'misArticulos']);
    Route::post('/articulos', [ArticuloController::class, 'store']);
    Route::put('/articulos/{articulo}', [ArticuloController::class, 'update']);
    Route::patch('/articulos/{articulo}/estado', [ArticuloController::class, 'cambiarEstado']);
    Route::delete('/articulos/{articulo}', [ArticuloController::class, 'destroy']);

    Route::get('/auditoria', [AuditoriaController::class, 'index']);
});