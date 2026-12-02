<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Ticket extends Model
{
    protected $fillable = [
        'user_id', 'program_session_id', 'venue_seat_id', 'seat_group_id',
        'order_code', 'scan_code', 'status', 'bot_confirm_code',
        'bot_confirmed_at', 'hold_expires_at', 'bot_confirm_requested_at',
        'whatsapp_confirmed_at', 'admin_approved_at',
    ];

    protected function casts(): array
    {
        return [
            'bot_confirmed_at' => 'datetime',
            'hold_expires_at' => 'datetime',
            'bot_confirm_requested_at' => 'datetime',
            'whatsapp_confirmed_at' => 'datetime',
            'admin_approved_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function programSession(): BelongsTo
    {
        return $this->belongsTo(ProgramSession::class);
    }

    public function venueSeat(): BelongsTo
    {
        return $this->belongsTo(VenueSeat::class);
    }

    public function seatGroup(): BelongsTo
    {
        return $this->belongsTo(SeatGroup::class);
    }

    public function foodOrder(): HasOne
    {
        return $this->hasOne(FoodOrder::class);
    }
}
