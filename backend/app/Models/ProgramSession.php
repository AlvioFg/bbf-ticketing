<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProgramSession extends Model
{
    protected $fillable = [
        'event_id', 'title', 'speaker_name', 'speaker_bio', 'poster_url',
        'speaker_profession', 'speaker_achievement', 'speaker_experience_years', 'speaker_career',
        'session_number', 'starts_at', 'ends_at', 'capacity',
    ];

    protected $casts = [
        'speaker_career' => 'array',
        'speaker_experience_years' => 'integer',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }
}
