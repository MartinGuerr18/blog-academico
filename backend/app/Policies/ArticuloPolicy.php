<?php

namespace App\Policies;

use App\Models\Articulo;
use App\Models\User;

class ArticuloPolicy
{
    public function create(User $user): bool
    {
        return (bool) $user->activo;
    }

    public function update(User $user, Articulo $articulo): bool
    {
        return $user->id === $articulo->autor_id;
    }

    public function delete(User $user, Articulo $articulo): bool
    {
        return $user->id === $articulo->autor_id;
    }
}