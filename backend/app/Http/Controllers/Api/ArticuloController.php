<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Articulo;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class ArticuloController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Articulo::with([
            'autor:id,nombre,perfil_id',
            'categoria:id,nombre,slug',
            'etiquetas:id,nombre,slug',
        ])->where('estado', 'publicado');

        if ($request->filled('categoria_id')) {
            $query->where('categoria_id', $request->integer('categoria_id'));
        }

        if ($request->filled('etiqueta_id')) {
            $etiquetaId = $request->integer('etiqueta_id');
            $query->whereHas('etiquetas', fn ($q) => $q->where('etiquetas.id', $etiquetaId));
        }

        if ($request->filled('q')) {
            $termino = $request->string('q')->trim()->toString();
            $query->where(function ($q) use ($termino) {
                $q->where('titulo', 'like', "%{$termino}%")
                  ->orWhere('resumen', 'like', "%{$termino}%");
            });
        }

        return response()->json([
            'data' => $query->orderByDesc('publicado_en')->orderByDesc('id')->get(),
        ]);
    }

    public function misArticulos(Request $request): JsonResponse
    {
        $articulos = Articulo::with([
            'categoria:id,nombre,slug',
            'etiquetas:id,nombre,slug',
        ])
            ->where('autor_id', $request->user()->id)
            ->orderByDesc('updated_at')
            ->get();

        return response()->json([
            'data' => $articulos,
        ]);
    }

    public function show(Articulo $articulo): JsonResponse
    {
        $articulo->load([
            'autor:id,nombre,perfil_id',
            'categoria:id,nombre,slug',
            'etiquetas:id,nombre,slug',
        ]);

        return response()->json([
            'data' => $articulo,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Articulo::class);

        $data = $request->validate([
            'categoria_id' => ['required', 'integer', 'exists:categorias,id'],
            'titulo' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220'],
            'resumen' => ['nullable', 'string', 'max:500'],
            'contenido' => ['required', 'string'],
            'estado' => ['nullable', 'in:borrador,publicado,archivado'],
            'etiquetas' => ['nullable', 'array'],
            'etiquetas.*' => ['integer'],
        ]);

        $slug = ! empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['titulo']) . '-' . Str::lower(Str::random(5));

        $estado = $data['estado'] ?? 'borrador';
        $etiquetasJson = isset($data['etiquetas'])
            ? json_encode(array_values($data['etiquetas']))
            : null;

        try {
            DB::statement(
                'CALL sp_crear_articulo_con_etiquetas(?, ?, ?, ?, ?, ?, ?, ?, @p_articulo_id)',
                [
                    $request->user()->id,
                    $data['categoria_id'],
                    $data['titulo'],
                    $slug,
                    $data['resumen'] ?? null,
                    $data['contenido'],
                    $estado,
                    $etiquetasJson,
                ]
            );

            $resultado = DB::selectOne('SELECT @p_articulo_id AS id');
            $articulo = Articulo::with(['autor:id,nombre,perfil_id', 'categoria:id,nombre,slug', 'etiquetas:id,nombre,slug'])
                ->findOrFail($resultado->id);

            return response()->json([
                'message' => 'Articulo creado correctamente.',
                'data' => $articulo,
            ], 201);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'No se pudo crear el articulo.',
                'error' => $e->errorInfo[2] ?? $e->getMessage(),
            ], 422);
        }
    }

    public function update(Request $request, Articulo $articulo): JsonResponse
    {
        Gate::authorize('update', $articulo);

        $data = $request->validate([
            'categoria_id' => ['sometimes', 'integer', 'exists:categorias,id'],
            'titulo' => ['sometimes', 'string', 'max:200'],
            'resumen' => ['nullable', 'string', 'max:500'],
            'contenido' => ['sometimes', 'string'],
            'etiquetas' => ['nullable', 'array'],
            'etiquetas.*' => ['integer', 'exists:etiquetas,id'],
        ]);

        $articulo->fill(collect($data)->except('etiquetas')->toArray());
        $articulo->save();

        if (array_key_exists('etiquetas', $data)) {
            $articulo->etiquetas()->sync($data['etiquetas'] ?? []);
        }

        $articulo->load(['autor:id,nombre,perfil_id', 'categoria:id,nombre,slug', 'etiquetas:id,nombre,slug']);

        return response()->json([
            'message' => 'Articulo actualizado correctamente.',
            'data' => $articulo,
        ]);
    }

    public function cambiarEstado(Request $request, Articulo $articulo): JsonResponse
    {
        Gate::authorize('update', $articulo);

        $data = $request->validate([
            'estado' => ['required', 'in:borrador,publicado,archivado'],
        ]);

        try {
            DB::statement(
                'CALL sp_cambiar_estado_articulo(?, ?, ?)',
                [$articulo->id, $request->user()->id, $data['estado']]
            );

            $articulo->refresh()->load(['autor:id,nombre,perfil_id', 'categoria:id,nombre,slug', 'etiquetas:id,nombre,slug']);

            return response()->json([
                'message' => 'Estado actualizado correctamente.',
                'data' => $articulo,
            ]);
        } catch (QueryException $e) {
            return response()->json([
                'message' => 'No se pudo cambiar el estado del articulo.',
                'error' => $e->errorInfo[2] ?? $e->getMessage(),
            ], 422);
        }
    }

    public function destroy(Articulo $articulo): JsonResponse
    {
        Gate::authorize('delete', $articulo);

        $articulo->delete();

        return response()->json([
            'message' => 'Articulo eliminado correctamente.',
        ]);
    }
}