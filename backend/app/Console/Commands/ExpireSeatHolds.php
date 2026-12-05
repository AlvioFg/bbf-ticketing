<?php

namespace App\Console\Commands;

use App\Models\Ticket;
use App\Services\SeatHoldService;
use Illuminate\Console\Command;

class ExpireSeatHolds extends Command
{
    protected $signature = 'tickets:expire-holds';

    protected $description = 'Release expired seat holds for tickets that were never checked out';

    public function handle(SeatHoldService $holds): int
    {
        // Hanya tiket "held" (belum checkout) yang boleh kedaluwarsa.
        // Tiket yang sudah diproses (WA/admin/confirmed) tidak dibatalkan otomatis.
        Ticket::query()
            ->where('status', 'held')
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
