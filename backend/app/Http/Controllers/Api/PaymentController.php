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

    /**
     * Tunai: panitia menghubungi pemesan via WhatsApp untuk konfirmasi ulang.
     * Pembayaran tetap pending sampai admin menandai lunas.
     */
    public function requestCash(Request $request, FoodOrder $foodOrder): JsonResponse
    {
        if ($foodOrder->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($foodOrder->total_cents < 1) {
            return response()->json(['message' => 'Total pesanan kosong.'], 422);
        }

        $user = $request->user();

        $payment = Payment::query()->updateOrCreate(
            ['food_order_id' => $foodOrder->id],
            [
                'method' => 'cash',
                'status' => 'pending',
                'amount_cents' => $foodOrder->total_cents,
                'qris_payload' => null,
                'expires_at' => now()->addDay(),
                'paid_at' => null,
            ]
        );

        $foodOrder->status = 'pending_payment';
        $foodOrder->save();

        // Pesanan tunai dibuat → tiket ikut diproses supaya kursinya terkunci.
        $this->processLinkedTicket($foodOrder);

        return response()->json([
            'payment' => [
                'id' => $payment->id,
                'method' => 'cash',
                'status' => $payment->status,
                'amount_cents' => $payment->amount_cents,
            ],
            'contact' => [
                'name' => $user->name,
                'phone' => $user->phone,
            ],
            'message' => 'Panitia akan menghubungi kamu via WhatsApp untuk konfirmasi.',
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

        // Pembayaran lunas → proses tiket terkait supaya kursinya terkunci.
        $this->processLinkedTicket($order);

        return response()->json([
            'payment' => ['status' => 'paid'],
            'food_order' => [
                'status' => $order->status,
                'queue_number' => $order->queue_number,
            ],
        ]);
    }

    /**
     * Naikkan status tiket yang menempel pada pesanan makanan menjadi
     * "pending_whatsapp" agar kursinya final dan tidak bisa diganti.
     */
    private function processLinkedTicket(FoodOrder $order): void
    {
        $ticket = $order->ticket;
        if (! $ticket) {
            return;
        }
        if (! in_array($ticket->status, ['held', 'pending_whatsapp'], true)) {
            return;
        }

        $ticket->status = 'pending_whatsapp';
        $ticket->bot_confirm_requested_at ??= now();
        $ticket->hold_expires_at = now()->addSeconds(\App\Services\SeatHoldService::HOLD_TTL_SECONDS);
        $ticket->save();
    }
}
