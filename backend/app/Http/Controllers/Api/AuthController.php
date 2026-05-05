<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AdminAuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Login user and create session.
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        // Rate limiting
        $throttleKey = 'login:' . $request->ip();
        $maxAttempts = config('app.rate_limit_login_attempts', 5);
        $decayMinutes = config('app.rate_limit_login_decay_minutes', 1);

        if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return $this->error(
                "Too many login attempts. Please try again in {$seconds} seconds.",
                'RATE_LIMIT_EXCEEDED',
                429
            );
        }

        if (!Auth::attempt($request->only('email', 'password'))) {
            RateLimiter::hit($throttleKey, $decayMinutes * 60);
            return $this->error(
                'Invalid email or password',
                'INVALID_CREDENTIALS',
                401
            );
        }

        RateLimiter::clear($throttleKey);

        $user = Auth::user();

        // Check if user is active
        if (!$user->is_active) {
            Auth::logout();
            return $this->error(
                'Your account has been disabled',
                'ACCOUNT_DISABLED',
                403
            );
        }

        $request->session()->regenerate();

        // Log audit
        AdminAuditLog::log(
            $user->id,
            'login',
            'auth',
            $user->id,
            null,
            null,
            ['method' => 'session'],
            $request->ip(),
            $request->userAgent()
        );

        return $this->success([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->getAllPermissions(),
            ],
        ]);
    }

    /**
     * Logout user and invalidate session.
     */
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user) {
            // Log audit
            AdminAuditLog::log(
                $user->id,
                'logout',
                'auth',
                $user->id,
                null,
                null,
                null,
                $request->ip(),
                $request->userAgent()
            );
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->success(null, 204);
    }

    /**
     * Get current authenticated user.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return $this->error('Unauthenticated', 'UNAUTHORIZED', 401);
        }

        return $this->success([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
                'permissions' => $user->getAllPermissions(),
            ],
        ]);
    }
}
