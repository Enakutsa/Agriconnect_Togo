<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Non authentifié'
            ], 401);
        }

        // ✅ Nettoyer les espaces et comparer
        $roleUser = trim($user->role);
        $rolesAutorises = array_map('trim', $roles);

        if (!in_array($roleUser, $rolesAutorises)) {
            return response()->json([
                'message'        => 'Accès refusé',
                'role_detecte'   => $roleUser,
                'roles_attendus' => $rolesAutorises
            ], 403);
        }

        return $next($request);
    }
}