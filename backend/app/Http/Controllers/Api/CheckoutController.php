<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoodOrder;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Cache;

class CheckoutController extends Controller
{
    public function create(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if (! in_array($ticket->status, ['held', 'pending_whatsapp', 'pending_admin', 'confirmed'], true)) {
            return response()->json(['message' => 'Booking tidak aktif. Silakan pilih kursi kembali.'], 422);
        }
        if (in_array($ticket->status, ['held', 'pending_whatsapp', 'pending_admin'], true)
            && (! $ticket->hold_expires_at || $ticket->hold_expires_at->isPast())) {
            return response()->json(['message' => 'Hold kursi kedaluwarsa. Pilih kursi kembali.'], 422);
        }

        $data = $request->validate([
            'food_order_id' => ['nullable', 'integer', 'exists:food_orders,id'],
        ]);

        $order = null;
        if (! empty($data['food_order_id'])) {
            $order = FoodOrder::query()->whereKey($data['food_order_id'])
                ->where('ticket_id', $ticket->id)
                ->where('user_id', $ticket->user_id)
                ->firstOrFail();
        }

        // Queue the asynchronous WhatsApp question here when a WhatsApp provider is configured.
        $requestId = (string) Str::uuid();
        Cache::put("ticket_checkout:{$requestId}", [
            'ticket_id' => $ticket->id,
            'food_order_id' => $order?->id,
            'user_id' => $ticket->user_id,
            'created_at' => now()->toIso8601String(),
        ], now()->addMinutes(15));

        if ($ticket->status === 'held') {
            $ticket->status = 'pending_whatsapp';
            $ticket->bot_confirm_requested_at = now();
            $ticket->hold_expires_at = now()->addSeconds(\App\Services\SeatHoldService::HOLD_TTL_SECONDS);
            $ticket->save();

            return response()->json([
                'request_id' => $requestId,
                'status' => 'whatsapp_confirmation_pending',
                'ticket' => ['status' => 'pending_whatsapp'],
                'message' => 'Permintaan checkout disiapkan. Bot WhatsApp akan meminta konfirmasi sebelum tiket diterbitkan.',
            ], 202);
        }

        return response()->json([
            'request_id' => $requestId,
            'status' => $ticket->status,
            'ticket' => ['status' => $ticket->status],
            'message' => 'Checkout diterima.',
        ]);
    }
}
