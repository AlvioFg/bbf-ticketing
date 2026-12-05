<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\MenuCategory;
use App\Models\ProgramSession;
use App\Models\Ticket;
use App\Models\VenueSeat;
use App\Services\SeatHoldService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function __construct(private SeatHoldService $holds) {}

    public function event(): JsonResponse
    {
        $event = Event::query()->with('programSessions')->first();
        if (! $event) {
            return response()->json(['message' => 'Event belum disetup.'], 404);
        }

        return response()->json([
            'event' => [
                'id' => $event->id,
                'slug' => $event->slug,
                'name' => $event->name,
                'tagline' => $event->tagline,
                'event_date' => $event->event_date?->toDateString(),
                'venue' => $event->venue,
            ],
            'sessions' => $event->programSessions->map(fn (ProgramSession $s) => [
                'id' => $s->id,
                'title' => $s->title,
                'speaker_name' => $s->speaker_name,
                'speaker_bio' => $s->speaker_bio,
                'poster_url' => $s->poster_url,
                'session_number' => $s->session_number,
                'starts_at' => $s->starts_at,
                'capacity' => $s->capacity,
            ]),
        ]);
    }

    public function session(ProgramSession $programSession): JsonResponse
    {
        $programSession->load('event');

        return response()->json([
            'session' => [
                'id' => $programSession->id,
                'title' => $programSession->title,
                'speaker_name' => $programSession->speaker_name,
                'speaker_bio' => $programSession->speaker_bio,
                'speaker_profession' => $programSession->speaker_profession,
                'speaker_achievement' => $programSession->speaker_achievement,
                'speaker_experience_years' => $programSession->speaker_experience_years,
                'speaker_career' => $programSession->speaker_career ?? [],
                'poster_url' => $programSession->poster_url,
                'session_number' => $programSession->session_number,
                'starts_at' => $programSession->starts_at,
                'event' => [
                    'name' => $programSession->event->name,
                    'event_date' => $programSession->event->event_date?->toDateString(),
                ],
            ],
        ]);
    }

    public function seats(Request $request, ProgramSession $programSession): JsonResponse
    {
        $event = $programSession->event;
        $seats = VenueSeat::query()->where('event_id', $event->id)->orderBy('row_letter')->orderBy('seat_number')->get();

        $userId = $request->user()?->id;

        // Status tiket milik user ini untuk sesi ini (dipakai UI untuk mengunci kursi).
        $myTicket = $userId
            ? Ticket::query()
                ->where('user_id', $userId)
                ->where('program_session_id', $programSession->id)
                ->whereIn('status', ['held', 'pending_whatsapp', 'pending_admin', 'confirmed'])
                ->first()
            : null;

        $soldIds = Ticket::query()
            ->where('program_session_id', $programSession->id)
            ->whereIn('status', ['confirmed'])
            ->pluck('venue_seat_id')
            ->all();

        $heldIds = Ticket::query()
            ->where('program_session_id', $programSession->id)
            ->where(function ($query) {
                // Tiket yang sudah diproses selalu dianggap terisi, walau hold-nya
                // sudah melewati TTL (statusnya tidak dibatalkan otomatis).
                $query->whereIn('status', ['pending_whatsapp', 'pending_admin'])
                    ->orWhere(function ($held) {
                        $held->where('status', 'held')
                            ->where('hold_expires_at', '>', now());
                    });
            })
            ->pluck('venue_seat_id')
            ->all();

        $payload = $seats->map(function (VenueSeat $seat) use ($programSession, $soldIds, $heldIds, $userId) {
            $status = 'available';
            if (in_array($seat->id, $soldIds, true)) {
                $status = 'sold';
            } elseif (in_array($seat->id, $heldIds, true)) {
                $status = 'held';
            } else {
                $hold = $this->holds->getHold($programSession->id, $seat->id);
                if ($hold) {
                    $status = ($userId && $hold['user_id'] === $userId) ? 'yours' : 'held';
                }
            }

            return [
                'id' => $seat->id,
                'label' => $seat->label,
                'row' => $seat->row_letter,
                'number' => $seat->seat_number,
                'status' => $status,
            ];
        });

        return response()->json([
            'seats' => $payload,
            'my_ticket' => $myTicket ? [
                'id' => $myTicket->id,
                'status' => $myTicket->status,
                'venue_seat_id' => $myTicket->venue_seat_id,
            ] : null,
        ]);
    }

    public function menu(): JsonResponse
    {
        $categories = MenuCategory::query()
            ->with(['items' => fn ($q) => $q->where('is_active', true)->orderBy('name')])
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'categories' => $categories->map(fn (MenuCategory $c) => [
                'id' => $c->id,
                'slug' => $c->slug,
                'name' => $c->name,
                'items' => $c->items->map(fn ($item) => [
                    'id' => $item->id,
                    'name' => $item->name,
                    'description' => $item->description,
                    'price_cents' => $item->price_cents,
                    'image_url' => $item->image_url,
                ]),
            ]),
        ]);
    }
}
