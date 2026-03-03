<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CheckOtp
{
    public function handle(Request $request, Closure $next)
    {
        // ✅ Laisser passer la page OTP elle-même
        if ($request->is('admin/admin-otp')) {
            return $next($request);
        }

        // ✅ Si connecté mais OTP pas encore validé → rediriger vers OTP
        if (Auth::check() && session('otp_validated') !== true) {
            return redirect('/admin/admin-otp');
        }

        return $next($request);
    }
}