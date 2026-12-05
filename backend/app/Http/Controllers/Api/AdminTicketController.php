<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoodOrder;
use App\Models\Ticket;
use App\Services\SeatHoldService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminTicketController extends Controller
{
    private function authorizeAdmin(Request $request): bool
    {
        $key = (string) $request->header('X-Admin-Key');

        return $key !== '' && hash_equals((string) config('app.key'), $key);
    }

    public function pending(Request $request): JsonResponse
    {
        if (! $this->authorizeAdmin($request)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $tickets = Ticket::query()
            ->where('status', 'pending_admin')
            ->where('hold_expires_at', '>', now())
            ->with(['user', 'programSession', 'venueSeat'])
            ->orderBy('whatsapp_confirmed_at')
            ->get()
            ->map(fn (Ticket $ticket) => [
                'id' => $ticket->id,
                'user' => ['name' => $ticket->user->name, 'phone' => $ticket->user->phone],
                'event_session' => $ticket->programSession->title,
                'seat' => $ticket->venueSeat->label,
                'order_code' => $ticket->order_code,
                'whatsapp_confirmed_at' => $ticket->whatsapp_confirmed_at?->toIso8601String(),
                'hold_expires_at' => $ticket->hold_expires_at?->toIso8601String(),
            ]);

        $orders = FoodOrder::query()
            ->whereIn('status', ['paid', 'preparing', 'ready'])
            ->with(['items.menuItem', 'user', 'ticket.user', 'ticket.programSession', 'ticket.venueSeat'])
            ->orderBy('created_at')
            ->get()
            ->map(fn (FoodOrder $order) => [
                'order_number' => $order->order_number,
                'queue_number' => $order->queue_number,
                'status' => $order->status,
                'total_cents' => $order->total_cents,
                'mode' => $order->ticket_id ? 'ticket' : 'food_only',
                'customer' => [
                    'name' => $order->user->name,
                    'phone' => $order->user->phone,
                ],
                'ticket' => $order->ticket ? [
                    'code' => $order->ticket->scan_code,
                    'session' => $order->ticket->programSession->title,
                    'seat' => $order->ticket->venueSeat->label,
                ] : null,
                'items' => $order->items->map(fn ($line) => [
                    'name' => $line->menuItem->name,
                    'quantity' => $line->quantity,
                ]),
            ]);

        return response()->json(['pending_tickets' => $tickets, 'orders' => $orders]);
    }

    public function approveTicket(Request $request, int $ticketId, SeatHoldService $holds): JsonResponse
    {
        if (! $this->authorizeAdmin($request)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $ticket = Ticket::query()->findOrFail($ticketId);
        if ($ticket->status !== 'pending_admin' || $ticket->hold_expires_at?->isPast()) {
            return response()->json(['message' => 'Booking tidak lagi menunggu persetujuan.'], 422);
        }

        $ticket->status = 'confirmed';
        $ticket->admin_approved_at = now();
        $ticket->save();
        $holds->release($ticket->program_session_id, $ticket->venue_seat_id);

        return response()->json(['ticket' => [
            'id' => $ticket->id,
            'status' => $ticket->status,
            'scan_code' => $ticket->scan_code,
        ]]);
    }

    public function updateFoodStatus(Request $request, string $orderNumber): JsonResponse
    {
        if (! $this->authorizeAdmin($request)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $data = $request->validate([
            'status' => ['required', 'in:preparing,ready'],
        ]);
        $order = FoodOrder::query()->where('order_number', $orderNumber)->firstOrFail();
        $allowed = $order->status === 'paid' && $data['status'] === 'preparing'
            || $order->status === 'preparing' && $data['status'] === 'ready';

        if (! $allowed) {
            return response()->json(['message' => 'Transisi status tidak valid.'], 422);
        }

        $order->status = $data['status'];
        $order->save();

        return response()->json(['order_number' => $order->order_number, 'status' => $order->status]);
    }
}
