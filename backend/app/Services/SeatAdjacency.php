<?php

namespace App\Services;

use App\Models\VenueSeat;
use Illuminate\Support\Collection;

class SeatAdjacency
{
    public static function adjacentIds(VenueSeat $seat, Collection $allSeats): array
    {
        return $allSeats
            ->filter(function (VenueSeat $other) use ($seat) {
                if ($other->id === $seat->id) {
                    return false;
                }
                $sameRow = $other->row_letter === $seat->row_letter
                    && abs($other->seat_number - $seat->seat_number) === 1;
                $sameCol = $other->seat_number === $seat->seat_number
                    && abs(ord($other->row_letter) - ord($seat->row_letter)) === 1;

                return $sameRow || $sameCol;
            })
            ->pluck('id')
            ->values()
            ->all();
    }

    public static function isAdjacent(VenueSeat $a, VenueSeat $b): bool
    {
        if ($a->id === $b->id) {
            return false;
        }
        $sameRow = $a->row_letter === $b->row_letter && abs($a->seat_number - $b->seat_number) === 1;
        $sameCol = $a->seat_number === $b->seat_number
            && abs(ord($a->row_letter) - ord($b->row_letter)) === 1;

        return $sameRow || $sameCol;
    }
}
