<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoodOrder;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function createQris(Request $request, FoodOrder $foodOrder): JsonResponse
    {
        if ($foodOrder->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($foodOrder->total_cents < 1) {
            return response()->json(['message' => 'Total pesanan kosong.'], 422);
        }

        $expires = now()->addMinutes(30);

        $payment = Payment::query()->updateOrCreate(
            ['food_order_id' => $foodOrder->id],
            [
                'method' => 'qris',
                'status' => 'pending',
                'amount_cents' => $foodOrder->total_cents,
                'qris_payload' => 'QRIS-MOCK-'.strtoupper(Str::random(12)),
                'expires_at' => $expires,
                'paid_at' => null,
            ]
        );

        $foodOrder->status = 'pending_payment';
        $foodOrder->save();

        return response()->json([
            'payment' => [
                'id' => $payment->id,
                'method' => 'qris',
                'status' => $payment->status,
                'amount_cents' => $payment->amount_cents,
                'qris_payload' => $payment->qris_payload,
                'expires_at' => $payment->expires_at?->toIso8601String(),
            ],
            'summary' => [
                'order_number' => $foodOrder->order_number,
                'total_cents' => $foodOrder->total_cents,
            ],
        ]);
    }

    public function simulatePaid(Request $request, Payment $payment): JsonResponse
    {
        if ($payment->foodOrder->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if (! app()->environment(['local', 'testing'])) {
            return response()->json(['message' => 'Hanya tersedia di environment local.'], 403);
        }

        $payment->status = 'paid';
        $payment->paid_at = now();
        $payment->save();

        $order = $payment->foodOrder;
        $order->status = 'paid';
        $order->queue_number = 'A-'.random_int(100, 999);
        $order->save();

        return response()->json([
            'payment' => ['status' => 'paid'],
            'food_order' => [
                'status' => $order->status,
                'queue_number' => $order->queue_number,
            ],
        ]);
    }
}
