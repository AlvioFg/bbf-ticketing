<?php

namespace App\Console\Commands;

use App\Models\Ticket;
use App\Services\SeatHoldService;
use Illuminate\Console\Command;

class ExpireSeatHolds extends Command
{
    protected $signature = 'tickets:expire-holds';

    protected $description = 'Release expired pending ticket seat holds';

    public function handle(SeatHoldService $holds): int
    {
        Ticket::query()
            ->whereIn('status', ['held', 'pending_whatsapp', 'pending_admin'])
            ->where('hold_expires_at', '<=', now())
            ->chunkById(100, function ($tickets) use ($holds) {
                foreach ($tickets as $ticket) {
                    $ticket->status = 'cancelled';
                    $ticket->save();
                    $holds->release($ticket->program_session_id, $ticket->venue_seat_id);
                }
            });

        return self::SUCCESS;
    }
}
