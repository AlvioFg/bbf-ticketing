<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

/** Seat holds via Laravel Cache (database/file) — Redis tidak wajib. */
class SeatHoldService
{
    public const HOLD_TTL_SECONDS = 900;

    public function lockKey(int $programSessionId, int $venueSeatId): string
    {
        return "seat_hold:{$programSessionId}:{$venueSeatId}";
    }

    public function groupKey(string $code): string
    {
        return "seat_group:{$code}";
    }

    /**
     * @return array{ok: bool, reason?: string, expires_at?: int}
     */
    public function acquire(int $programSessionId, int $venueSeatId, int $userId, ?string $groupCode = null): array
    {
        $key = $this->lockKey($programSessionId, $venueSeatId);
        $expiresAt = now()->addSeconds(self::HOLD_TTL_SECONDS)->timestamp;
        $payload = json_encode([
            'user_id' => $userId,
            'group_code' => $groupCode,
            'expires_at' => $expiresAt,
        ]);

        $acquired = Cache::add($key, $payload, self::HOLD_TTL_SECONDS);
        if (! $acquired) {
            $existing = $this->getHold($programSessionId, $venueSeatId);
            if ($existing && (int) $existing['user_id'] === $userId) {
                $this->extend($programSessionId, $venueSeatId);

                return ['ok' => true, 'expires_at' => $existing['expires_at']];
            }

            return ['ok' => false, 'reason' => 'seat_taken'];
        }

        return ['ok' => true, 'expires_at' => $expiresAt];
    }

    public function extend(int $programSessionId, int $venueSeatId): void
    {
        $key = $this->lockKey($programSessionId, $venueSeatId);
        $raw = Cache::get($key);
        if ($raw) {
            $hold = json_decode((string) $raw, true);
            if (is_array($hold)) {
                $hold['expires_at'] = now()->addSeconds(self::HOLD_TTL_SECONDS)->timestamp;
                Cache::put($key, json_encode($hold), self::HOLD_TTL_SECONDS);
            }
        }
    }

    public function release(int $programSessionId, int $venueSeatId): void
    {
        Cache::forget($this->lockKey($programSessionId, $venueSeatId));
    }

    /**
     * @return array{user_id: int, group_code: ?string, expires_at: int}|null
     */
    public function getHold(int $programSessionId, int $venueSeatId): ?array
    {
        $raw = Cache::get($this->lockKey($programSessionId, $venueSeatId));
        if (! $raw) {
            return null;
        }

        $data = json_decode((string) $raw, true);
        if (! is_array($data)) {
            return null;
        }

        return [
            'user_id' => (int) $data['user_id'],
            'group_code' => $data['group_code'] ?? null,
            'expires_at' => (int) ($data['expires_at'] ?? 0),
        ];
    }

    /**
     * @param  list<int>  $seatIds
     */
    public function storeGroupMeta(string $code, int $programSessionId, int $leaderUserId, array $seatIds): void
    {
        Cache::put(
            $this->groupKey($code),
            json_encode([
                'program_session_id' => $programSessionId,
                'leader_user_id' => $leaderUserId,
                'seat_ids' => $seatIds,
            ]),
            self::HOLD_TTL_SECONDS
        );
    }

    /**
     * @return array{program_session_id: int, leader_user_id: int, seat_ids: list<int>}|null
     */
    public function getGroupMeta(string $code): ?array
    {
        $raw = Cache::get($this->groupKey($code));
        if (! $raw) {
            return null;
        }

        $data = json_decode((string) $raw, true);
        if (! is_array($data)) {
            return null;
        }

        return [
            'program_session_id' => (int) $data['program_session_id'],
            'leader_user_id' => (int) $data['leader_user_id'],
            'seat_ids' => array_map('intval', $data['seat_ids'] ?? []),
        ];
    }
}
