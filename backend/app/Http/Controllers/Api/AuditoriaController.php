<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AuditoriaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perfil = $request->user()->load('perfil')->perfil?->nombre;

        if ($perfil !== 'administrador') {
            return response()->json([
                'message' => 'Acceso restringido solo a administradores.',
            ], 403);
        }

        $auditoria = DB::table('bitacora_auditoria')
            ->orderByDesc('id')
            ->limit(50)
            ->get();

        $errores = DB::table('bitacora_errores')
            ->orderByDesc('id')
            ->limit(50)
            ->get();

        return response()->json([
            'auditoria' => $auditoria,
            'errores' => $errores,
        ]);
    }
}