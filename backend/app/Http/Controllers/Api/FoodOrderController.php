<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoodOrder;
use App\Models\FoodOrderItem;
use App\Models\MenuItem;
use App\Models\Ticket;
use App\Services\SeatHoldService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class FoodOrderController extends Controller
{
    public function __construct(private SeatHoldService $holds) {}

    public function upsert(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }
        if (! in_array($ticket->status, ['pending_admin', 'confirmed'], true)) {
            return response()->json(['message' => 'Konfirmasi kehadiran dulu sebelum pesan makanan.'], 422);
        }

        $data = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_item_id' => ['required', 'integer', 'exists:menu_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ]);

        $this->holds->extend($ticket->program_session_id, $ticket->venue_seat_id);

        $lines = [];
        $total = 0;
        foreach ($data['items'] as $row) {
            $menu = MenuItem::query()->findOrFail($row['menu_item_id']);
            $qty = (int) $row['quantity'];
            $lines[] = ['menu' => $menu, 'qty' => $qty];
            $total += $menu->price_cents * $qty;
        }

        $order = FoodOrder::query()->updateOrCreate(
            ['ticket_id' => $ticket->id],
            [
                'user_id' => $ticket->user_id,
                'order_number' => strtoupper(Str::random(9)),
                'total_cents' => $total,
                'status' => 'draft',
            ]
        );

        $order->items()->delete();
        foreach ($lines as $line) {
            FoodOrderItem::query()->create([
                'food_order_id' => $order->id,
                'menu_item_id' => $line['menu']->id,
                'quantity' => $line['qty'],
                'unit_price_cents' => $line['menu']->price_cents,
            ]);
        }

        $order->load('items.menuItem');

        return response()->json(['order' => $this->orderPayload($order)]);
    }

    /**
     * @return array<string, mixed>
     */
    private function orderPayload(FoodOrder $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'total_cents' => $order->total_cents,
            'status' => $order->status,
            'queue_number' => $order->queue_number,
            'items' => $order->items->map(fn (FoodOrderItem $i) => [
                'name' => $i->menuItem->name,
                'quantity' => $i->quantity,
                'unit_price_cents' => $i->unit_price_cents,
            ]),
        ];
    }
}
