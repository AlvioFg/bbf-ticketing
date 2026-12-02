<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20', 'unique:users,phone'],
            'password' => ['required', 'string', 'min:8'],
            'avatar_key' => ['sometimes', 'string', Rule::in(['1', '2', '3', '4', '5'])],
        ]);

        $data['avatar_key'] = $data['avatar_key'] ?? '1';

        $user = User::query()->create([
            ...$data,
            'api_token' => Str::random(60),
            'email_verified_at' => now(),
            'phone_verified_at' => now(),
        ]);

        return response()->json([
            'token' => $user->api_token,
            'user' => $this->userPayload($user),
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', $data['email'])->first();
        if (! $user || ! password_verify($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau kata sandi salah.'],
            ]);
        }

        if (! $user->api_token) {
            $user->api_token = Str::random(60);
            $user->save();
        }

        return response()->json([
            'token' => $user->api_token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $this->userPayload($request->user()),
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $data = $request->validate([
            'avatar_key' => ['required', 'string', Rule::in(['1', '2', '3', '4', '5'])],
        ]);

        $user = $request->user();
        $user->avatar_key = $data['avatar_key'];
        $user->save();

        return response()->json([
            'user' => $this->userPayload($user),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'avatar_key' => $user->avatar_key ?? '1',
        ];
    }
}
