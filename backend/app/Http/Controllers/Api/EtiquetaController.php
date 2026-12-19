<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Etiqueta;
use Illuminate\Http\JsonResponse;

class EtiquetaController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => Etiqueta::orderBy('nombre')->get(),
        ]);
    }
}