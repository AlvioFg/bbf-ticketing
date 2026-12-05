<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProgramSession;
use App\Models\Ticket;
use App\Models\VenueSeat;
use App\Services\SeatHoldService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TicketController extends Controller
{
    public function __construct(private SeatHoldService $holds) {}

    public function hold(Request $request, ProgramSession $programSession): JsonResponse
    {
        $data = $request->validate([
            'venue_seat_id' => ['required', 'integer', 'exists:venue_seats,id'],
            'seat_group_code' => ['nullable', 'string', 'size:8'],
        ]);

        $user = $request->user();

        $activeStatuses = ['held', 'pending_whatsapp', 'pending_admin', 'confirmed'];
        $existing = Ticket::query()
            ->where('user_id', $user->id)
            ->where('program_session_id', $programSession->id)
            ->whereIn('status', $activeStatuses)
            ->first();

        // Hanya tiket "held" (belum checkout) yang boleh kedaluwarsa.
        // Tiket yang sudah diproses tidak dibatalkan otomatis.
        if ($existing && $existing->status === 'held' && $existing->hold_expires_at?->isPast()) {
            $existing->status = 'cancelled';
            $existing->save();
            $this->holds->release($existing->program_session_id, $existing->venue_seat_id);
            $existing = null;
        }

        if ($existing && $existing->venue_seat_id !== (int) $data['venue_seat_id']) {
            // Sudah diproses/diterbitkan → kursi terkunci.
            // Status "held" (belum checkout) masih boleh ganti kursi: lepas hold lama.
            if (in_array($existing->status, ['pending_whatsapp', 'pending_admin', 'confirmed'], true)) {
                $messages = [
                    'pending_whatsapp' => 'Pesanan kamu sudah diproses. Kursi tidak bisa diubah lagi.',
                    'pending_admin' => 'Tiket kamu sedang menunggu persetujuan panitia, kursi tidak bisa diubah.',
                    'confirmed' => 'Tiket kamu untuk sesi ini sudah dikonfirmasi panitia, kursi tidak bisa diubah.',
                ];

                return response()->json([
                    'message' => $messages[$existing->status],
                    'ticket_id' => $existing->id,
                ], 422);
            }

            // Belum checkout: lepas kursi lama lalu lanjut pilih kursi baru.
            $this->holds->release($existing->program_session_id, $existing->venue_seat_id);
            $existing->status = 'cancelled';
            $existing->hold_expires_at = null;
            $existing->save();
            $existing = null;
        }

        // Tiket sudah diproses/diterbitkan untuk kursi yang sama:
        // jangan turunkan statusnya kembali ke "held" — cukup kembalikan tiket itu.
        if (
            $existing
            && $existing->venue_seat_id === (int) $data['venue_seat_id']
            && in_array($existing->status, ['pending_whatsapp', 'pending_admin', 'confirmed'], true)
        ) {
            return response()->json([
                'ticket' => $this->ticketPayload($existing->load('venueSeat', 'programSession.event')),
                'bot' => [
                    'channel' => 'whatsapp',
                    'status' => 'already_processed',
                    'hint' => 'Tiket sesi ini sudah diproses.',
                ],
            ]);
        }

        // Hanya tiket "held" yang boleh dibuat/diperbarui di sini.
        if ($existing && $existing->status === 'confirmed') {
            return response()->json([
                'message' => 'Tiket kamu untuk sesi ini sudah dikonfirmasi panitia.',
                'ticket_id' => $existing->id,
            ], 422);
        }

        $seat = VenueSeat::query()->findOrFail($data['venue_seat_id']);
        if ($seat->event_id !== $programSession->event_id) {
            return response()->json(['message' => 'Kursi tidak valid untuk event ini.'], 422);
        }

        $groupCode = $data['seat_group_code'] ?? null;
        $acquired = $this->holds->acquire($programSession->id, $seat->id, $user->id, $groupCode);
        if (! $acquired['ok']) {
            return response()->json(['message' => 'Kursi sedang dibooking orang lain.'], 409);
        }

        $ticket = Ticket::query()->updateOrCreate(
            [
                'user_id' => $user->id,
                'program_session_id' => $programSession->id,
            ],
            [
                'venue_seat_id' => $seat->id,
                'order_code' => strtoupper(Str::random(9)),
                'scan_code' => strtoupper(Str::random(4).'-'.Str::random(4).'-'.Str::random(4)),
                'status' => 'held',
                'bot_confirm_code' => null,
                'bot_confirm_requested_at' => now(),
                'whatsapp_confirmed_at' => null,
                'admin_approved_at' => null,
                'hold_expires_at' => now()->addSeconds(SeatHoldService::HOLD_TTL_SECONDS),
            ]
        );

        return response()->json([
            'ticket' => $this->ticketPayload($ticket->load('venueSeat', 'programSession.event')),
            'bot' => [
                'channel' => 'whatsapp',
                'status' => 'confirmation_request_queued',
                'hint' => 'Bot WhatsApp akan menghubungi kamu setelah checkout.',
            ],
        ]);
    }

    public function confirmBot(Request $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();
        if ($ticket->user_id !== $user->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($ticket->status === 'held') {
            $ticket->status = 'pending_whatsapp';
            $ticket->bot_confirm_requested_at = now();
            $ticket->save();

            return response()->json([
                'ticket' => $this->ticketPayload($ticket->fresh()->load('venueSeat', 'programSession.event')),
                'message' => 'Konfirmasi WhatsApp diminta. Setelah kamu menyetujui pesan bot, tiket menunggu approval admin.',
            ]);
        }

        if (! $ticket->hold_expires_at || $ticket->hold_expires_at->isPast()) {
            return response()->json(['message' => 'Waktu hold kursi sudah habis. Silakan booking ulang.'], 422);
        }

        if ($ticket->status !== 'pending_whatsapp') {
            return response()->json(['message' => 'Tiket tidak menunggu konfirmasi WhatsApp.'], 422);
        }

        $ticket->status = 'pending_admin';
        $ticket->hold_expires_at = now()->addSeconds(SeatHoldService::HOLD_TTL_SECONDS);
        $ticket->whatsapp_confirmed_at = now();
        $ticket->save();

        return response()->json([
            'ticket' => $this->ticketPayload($ticket->fresh()->load('venueSeat', 'programSession.event')),
            'message' => 'Konfirmasi kamu diterima. Tiket menunggu persetujuan panitia.',
        ]);
    }

    public function adminApprove(Request $request, Ticket $ticket): JsonResponse
    {
        $data = $request->validate([
            'admin_key' => ['required', 'string'],
        ]);

        if (! hash_equals((string) config('app.key'), $data['admin_key'])) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        if ($ticket->status !== 'pending_admin' || $ticket->hold_expires_at?->isPast()) {
            return response()->json(['message' => 'Booking tidak lagi menunggu persetujuan.'], 422);
        }

        $ticket->status = 'confirmed';
        $ticket->admin_approved_at = now();
        $ticket->save();

        return response()->json([
            'ticket' => $this->ticketPayload($ticket->fresh()->load('venueSeat', 'programSession.event')),
        ]);
    }

    public function denyByBot(Request $request, Ticket $ticket): JsonResponse
    {
        $user = $request->user();
        if ($ticket->user_id !== $user->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }
        if (! in_array($ticket->status, ['pending_whatsapp', 'pending_admin'], true)) {
            return response()->json(['message' => 'Booking ini tidak dapat dibatalkan.'], 422);
        }

        $ticket->status = 'cancelled';
        $ticket->save();
        $this->holds->release($ticket->program_session_id, $ticket->venue_seat_id);

        return response()->json(['message' => 'Booking dibatalkan dan kursi dilepas.']);
    }

    public function show(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $ticket->load(['venueSeat', 'programSession.event', 'foodOrder.items.menuItem', 'foodOrder.payment']);

        return response()->json([
            'ticket' => $this->ticketPayload($ticket),
            'receipts' => $this->dualReceipts($ticket),
        ]);
    }

    public function myTickets(Request $request): JsonResponse
    {
        $tickets = Ticket::query()
            ->where('user_id', $request->user()->id)
            ->with(['venueSeat', 'programSession.event'])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'tickets' => $tickets->map(fn (Ticket $t) => $this->ticketPayload($t)),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function ticketPayload(Ticket $ticket): array
    {
        $foodOrder = $ticket->foodOrder;
        $payment = $foodOrder?->payment;

        return [
            'id' => $ticket->id,
            'order_code' => $ticket->order_code,
            'scan_code' => $ticket->scan_code,
            'status' => $ticket->status,
            'hold_expires_at' => $ticket->hold_expires_at?->toIso8601String(),
            'bot_confirm_requested_at' => $ticket->bot_confirm_requested_at?->toIso8601String(),
            'whatsapp_confirmed_at' => $ticket->whatsapp_confirmed_at?->toIso8601String(),
            'admin_approved_at' => $ticket->admin_approved_at?->toIso8601String(),
            'seat' => [
                'label' => $ticket->venueSeat->label,
            ],
            'session' => [
                'id' => $ticket->programSession->id,
                'title' => $ticket->programSession->title,
                'session_number' => $ticket->programSession->session_number,
                'speaker_name' => $ticket->programSession->speaker_name,
                'starts_at' => $ticket->programSession->starts_at,
            ],
            'event' => [
                'name' => $ticket->programSession->event->name,
                'event_date' => $ticket->programSession->event->event_date?->toDateString(),
            ],
            'food' => $foodOrder ? [
                'order_number' => $foodOrder->order_number,
                'queue_number' => $foodOrder->queue_number,
                'total_cents' => $foodOrder->total_cents,
                'status' => $foodOrder->status,
                'payment_status' => $payment?->status,
            ] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function dualReceipts(Ticket $ticket): array
    {
        $admission = [
            'type' => 'admission',
            'title' => 'Tiket Masuk (Gratis)',
            'amount_cents' => 0,
            'lines' => [
                ['label' => 'Event', 'value' => $ticket->programSession->event->name],
                ['label' => 'Sesi', 'value' => 'Sesi '.$ticket->programSession->session_number],
                ['label' => 'Pemateri', 'value' => $ticket->programSession->speaker_name],
                ['label' => 'Kursi', 'value' => $ticket->venueSeat->label],
                ['label' => 'Kode scan', 'value' => $ticket->scan_code],
            ],
        ];

        $food = null;
        if ($ticket->foodOrder) {
            $order = $ticket->foodOrder;
            $food = [
                'type' => 'food',
                'title' => 'Pesanan Makanan',
                'amount_cents' => $order->total_cents,
                'queue_number' => $order->queue_number,
                'lines' => $order->items->map(fn ($line) => [
                    'label' => $line->menuItem->name.' x'.$line->quantity,
                    'value' => 'Rp '.number_format($line->unit_price_cents * $line->quantity / 100, 0, ',', '.'),
                ])->values()->all(),
            ];
        }

        return [
            'admission' => $admission,
            'food' => $food,
        ];
    }
}
