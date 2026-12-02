<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    protected $fillable = ['slug', 'name', 'tagline', 'event_date', 'venue'];

    protected function casts(): array
    {
        return ['event_date' => 'date'];
    }

    public function programSessions(): HasMany
    {
        return $this->hasMany(ProgramSession::class);
    }

    public function venueSeats(): HasMany
    {
        return $this->hasMany(VenueSeat::class);
    }
}
