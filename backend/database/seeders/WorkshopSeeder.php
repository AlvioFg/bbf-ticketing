<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use App\Models\ProgramSession;
use App\Models\VenueSeat;
use Illuminate\Database\Seeder;

class WorkshopSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::query()->firstOrCreate(
            ['slug' => 'bikini-bottom-fest'],
            [
                'name' => 'Bikini Bottom Fest',
                'tagline' => 'Workshop & Talkshow',
                'event_date' => '2026-12-11',
                'venue' => 'GOR Kampus',
            ]
        );

        foreach ([
            ['Talkshow: The Art of Becoming', 'Ahmad Irfan Maulana', 1, '09:00', '#ff6b8a'],
            ['Talkshow: Membangun Ide Jadi Nyata', 'Nama Pemateri B', 2, '13:00', '#06d6a0'],
        ] as [$title, $speaker, $num, $time, $color]) {
            ProgramSession::query()->updateOrCreate(
                ['event_id' => $event->id, 'session_number' => $num],
                [
                    'title' => $title,
                    'speaker_name' => $speaker,
                    'speaker_bio' => 'Pemateri workshop dan talkshow Bikini Bottom Fest.',
                    'poster_url' => null,
                    'starts_at' => $time,
                    'capacity' => 80,
                ]
            );
        }

        // Denah: 7 baris (A–G) × 8 kursi/baris (1–8) = 56 venue_seats
        $seatLabels = [];
        foreach (range('A', 'G') as $row) {
            for ($n = 1; $n <= 8; $n++) {
                $label = $row.$n;
                $seatLabels[] = $label;
                VenueSeat::query()->firstOrCreate(
                    ['event_id' => $event->id, 'label' => $label],
                    ['row_letter' => $row, 'seat_number' => $n]
                );
            }
        }

        VenueSeat::query()
            ->where('event_id', $event->id)
            ->whereNotIn('label', $seatLabels)
            ->delete();

        MenuCategory::query()->where('slug', 'semua')->first()?->delete();

        $catalog = [
            'makanan' => [
                'name' => 'Makanan',
                'items' => [
                    ['Kentang Goreng', 'Kentang renyah, disajikan hangat.', 1800000],
                    ['Nugget Ayam', 'Nugget ayam crispy isi 6.', 2200000],
                    ['Sosis Bakar', 'Sosis bakar dengan saus pilihan.', 1500000],
                ],
            ],
            'minuman' => [
                'name' => 'Minuman',
                'items' => [
                    ['Air Mineral', 'Air mineral botol 600 ml.', 800000],
                    ['Es Teh Manis', 'Teh manis dingin.', 1000000],
                    ['Lemon Tea', 'Teh lemon segar.', 1500000],
                ],
            ],
            'combo' => [
                'name' => 'Combo',
                'items' => [
                    ['Combo Teman', 'Kentang goreng dan dua minuman.', 3500000],
                    ['Combo Kenyang', 'Nasi, ayam, dan air mineral.', 4200000],
                    ['Combo Santai', 'Nugget dan es teh manis.', 2900000],
                ],
            ],
            'dessert' => [
                'name' => 'Dessert',
                'items' => [
                    ['Puding Cokelat', 'Puding cokelat lembut.', 1200000],
                    ['Donat Gula', 'Donat empuk bertabur gula.', 1000000],
                    ['Brownies Mini', 'Brownies cokelat potong.', 1500000],
                ],
            ],
            'snack' => [
                'name' => 'Snack',
                'items' => [
                    ['Keripik Kentang', 'Keripik kentang original.', 1200000],
                    ['Makaroni Pedas', 'Makaroni renyah level pedas.', 1000000],
                    ['Biskuit Cokelat', 'Biskuit cokelat ukuran personal.', 900000],
                ],
            ],
        ];

        foreach ($catalog as $sort => $categoryData) {
            $category = MenuCategory::query()->updateOrCreate(
                ['slug' => $sort],
                [
                    'name' => $categoryData['name'],
                    'sort_order' => array_search($sort, array_keys($catalog), true) + 1,
                ]
            );

            foreach ($categoryData['items'] as [$name, $description, $price]) {
                MenuItem::query()->updateOrCreate(
                    ['menu_category_id' => $category->id, 'name' => $name],
                    [
                        'description' => $description,
                        'price_cents' => $price,
                        'image_url' => null,
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
