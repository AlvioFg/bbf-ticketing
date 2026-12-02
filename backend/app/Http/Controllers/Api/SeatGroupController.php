<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProgramSession;
use App\Models\SeatGroup;
use App\Models\Ticket;
use App\Models\VenueSeat;
use App\Services\SeatAdjacency;
use App\Services\SeatHoldService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SeatGroupController extends Controller
{
    public function __construct(private SeatHoldService $holds) {}

    public function create(Request $request, ProgramSession $programSession): JsonResponse
    {
        $data = $request->validate([
            'venue_seat_id' => ['required', 'integer', 'exists:venue_seats,id'],
            'max_members' => ['nullable', 'integer', 'min:2', 'max:4'],
        ]);

        $user = $request->user();
        $seat = VenueSeat::query()->findOrFail($data['venue_seat_id']);
        $allSeats = VenueSeat::query()->where('event_id', $programSession->event_id)->get();
        $adjacentIds = SeatAdjacency::adjacentIds($seat, $allSeats);

        $code = strtoupper(Str::random(8));
        while (SeatGroup::query()->where('code', $code)->exists()) {
            $code = strtoupper(Str::random(8));
        }

        $group = SeatGroup::query()->create([
            'program_session_id' => $programSession->id,
            'leader_user_id' => $user->id,
            'code' => $code,
            'max_members' => $data['max_members'] ?? 4,
            'expires_at' => now()->addSeconds(SeatHoldService::HOLD_TTL_SECONDS),
        ]);

        $this->holds->storeGroupMeta($code, $programSession->id, $user->id, array_merge([$seat->id], $adjacentIds));

        return response()->json([
            'group' => [
                'code' => $group->code,
                'expires_at' => $group->expires_at->toIso8601String(),
                'leader_seat_id' => $seat->id,
                'suggested_seat_ids' => $adjacentIds,
                'share_message' => "Gabung duduk bareng: kode {$group->code} (masa aktif 15 menit)",
            ],
        ], 201);
    }

    public function show(string $code): JsonResponse
    {
        $group = SeatGroup::query()->where('code', $code)->first();
        $meta = $this->holds->getGroupMeta($code);

        if (! $group || ! $meta || $group->expires_at->isPast()) {
            return response()->json(['message' => 'Kode duduk bareng tidak valid atau kedaluwarsa.'], 404);
        }

        $memberCount = Ticket::query()
            ->where('seat_group_id', $group->id)
            ->whereIn('status', ['pending_whatsapp', 'pending_admin', 'confirmed'])
            ->count();

        return response()->json([
            'group' => [
                'code' => $group->code,
                'program_session_id' => $group->program_session_id,
                'expires_at' => $group->expires_at->toIso8601String(),
                'max_members' => $group->max_members,
                'members' => $memberCount,
                'suggested_seat_ids' => $meta['seat_ids'],
            ],
        ]);
    }

    public function joinHold(Request $request, string $code): JsonResponse
    {
        $data = $request->validate([
            'venue_seat_id' => ['required', 'integer', 'exists:venue_seats,id'],
        ]);

        $group = SeatGroup::query()->where('code', $code)->first();
        $meta = $this->holds->getGroupMeta($code);
        if (! $group || ! $meta || $group->expires_at->isPast()) {
            return response()->json(['message' => 'Kode tidak valid.'], 404);
        }

        $memberCount = Ticket::query()->where('seat_group_id', $group->id)->count();
        if ($memberCount >= $group->max_members) {
            return response()->json(['message' => 'Grup sudah penuh.'], 422);
        }

        $seatId = (int) $data['venue_seat_id'];
        if (! in_array($seatId, $meta['seat_ids'], true)) {
            return response()->json(['message' => 'Pilih kursi yang bersebelahan dengan grup.'], 422);
        }

        $programSession = ProgramSession::query()->findOrFail($group->program_session_id);
        $user = $request->user();

        $acquired = $this->holds->acquire($programSession->id, $seatId, $user->id, $code);
        if (! $acquired['ok']) {
            return response()->json(['message' => 'Kursi sudah diambil.'], 409);
        }

        $ticket = Ticket::query()->updateOrCreate(
            [
                'user_id' => $user->id,
                'program_session_id' => $programSession->id,
            ],
            [
                'venue_seat_id' => $seatId,
                'seat_group_id' => $group->id,
                'order_code' => strtoupper(Str::random(9)),
                'scan_code' => strtoupper(Str::random(4).'-'.Str::random(4).'-'.Str::random(4)),
                'status' => 'held',
                'bot_confirm_code' => null,
                'bot_confirm_requested_at' => now(),
                'hold_expires_at' => now()->addSeconds(SeatHoldService::HOLD_TTL_SECONDS),
            ]
        );

        if (! in_array($ticket->status, ['held', 'pending_whatsapp', 'pending_admin', 'confirmed'], true)) {
            return response()->json(['message' => 'Status tiket tidak valid.'], 422);
        }
        $ticket->status = 'pending_whatsapp';
        $ticket->bot_confirm_requested_at = now();
        $ticket->save();

        return response()->json([
            'ticket_id' => $ticket->id,
            'bot' => [
                'channel' => 'whatsapp',
                'status' => 'confirmation_request_queued',
                'hint' => 'Bot WhatsApp akan menghubungi kamu setelah checkout.',
            ],
        ]);
    }
}
