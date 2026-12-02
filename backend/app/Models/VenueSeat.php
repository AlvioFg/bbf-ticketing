<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VenueSeat extends Model
{
    protected $fillable = ['event_id', 'label', 'row_letter', 'seat_number'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
