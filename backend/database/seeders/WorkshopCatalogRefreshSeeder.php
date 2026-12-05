<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\MenuCategory;
use App\Models\MenuItem;
use App\Models\ProgramSession;
use Illuminate\Database\Seeder;

class WorkshopCatalogRefreshSeeder extends Seeder
{
    public function run(): void
    {
        $event = Event::query()->where('slug', 'bikini-bottom-fest')->firstOrFail();
        MenuCategory::query()->where('slug', 'semua')->first()?->delete();

        $sessions = [
            [
                1,
                'Talkshow: The Art of Becoming',
                'Ahmad Irfan Maulana',
                '09:00',
                'Senior Software Engineer',
                'Gold Medalist Web Technologies, World Skills Asia Abu Dhabi 2023',
                6,
                [
                    ['period' => '2024 — sekarang', 'role' => 'Senior Software Engineer', 'company' => 'Tujuhub'],
                    ['period' => '2022 — 2023', 'role' => 'Software Engineer', 'company' => 'Web · CIMB'],
                    ['period' => '2021 — 2022', 'role' => 'Software Engineer', 'company' => 'Web · Detikcom'],
                    ['period' => '2020 — 2021', 'role' => 'Software Engineer', 'company' => 'Backend · Sigi Systems'],
                ],
            ],
            [
                2,
                'Talkshow: Membangun Ide Jadi Nyata',
                'Nama Pemateri B',
                '13:00',
                'Product Designer',
                'Finalist UI/UX Design Competition 2024',
                4,
                [
                    ['period' => '2023 — sekarang', 'role' => 'Product Designer', 'company' => 'Studio Bikin Ide'],
                    ['period' => '2021 — 2023', 'role' => 'UI/UX Designer', 'company' => 'Digital · Nusantara Creative'],
                ],
            ],
        ];
        foreach ($sessions as [$number, $title, $speaker, $time, $profession, $achievement, $years, $career]) {
            ProgramSession::query()->updateOrCreate(
                ['event_id' => $event->id, 'session_number' => $number],
                [
                    'title' => $title,
                    'speaker_name' => $speaker,
                    'speaker_bio' => 'Pemateri workshop dan talkshow Bikini Bottom Fest.',
                    'speaker_profession' => $profession,
                    'speaker_achievement' => $achievement,
                    'speaker_experience_years' => $years,
                    'speaker_career' => $career,
                    'poster_url' => null,
                    'starts_at' => $time,
                    'capacity' => 80,
                ]
            );
        }

        $catalog = [
            'makanan' => ['Makanan', [
                ['Kentang Goreng', 'Kentang renyah, disajikan hangat.', 1800000],
                ['Nugget Ayam', 'Nugget ayam crispy isi 6.', 2200000],
                ['Sosis Bakar', 'Sosis bakar dengan saus pilihan.', 1500000],
            ]],
            'minuman' => ['Minuman', [
                ['Air Mineral', 'Air mineral botol 600 ml.', 800000],
                ['Es Teh Manis', 'Teh manis dingin.', 1000000],
                ['Lemon Tea', 'Teh lemon segar.', 1500000],
            ]],
            'combo' => ['Combo', [
                ['Combo Teman', 'Kentang goreng dan dua minuman.', 3500000],
                ['Combo Kenyang', 'Nasi, ayam, dan air mineral.', 4200000],
                ['Combo Santai', 'Nugget dan es teh manis.', 2900000],
            ]],
            'dessert' => ['Dessert', [
                ['Puding Cokelat', 'Puding cokelat lembut.', 1200000],
                ['Donat Gula', 'Donat empuk bertabur gula.', 1000000],
                ['Brownies Mini', 'Brownies cokelat potong.', 1500000],
            ]],
            'snack' => ['Snack', [
                ['Keripik Kentang', 'Keripik kentang original.', 1200000],
                ['Makaroni Pedas', 'Makaroni renyah level pedas.', 1000000],
                ['Biskuit Cokelat', 'Biskuit cokelat ukuran personal.', 900000],
            ]],
        ];

        foreach ($catalog as $index => [$categoryName, $items]) {
            $category = MenuCategory::query()->updateOrCreate(
                ['slug' => $index],
                ['name' => $categoryName, 'sort_order' => array_search($index, array_keys($catalog), true) + 1]
            );
            foreach ($items as [$name, $description, $price]) {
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
