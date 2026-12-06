<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Lab Jaringan',
                'location' => 'Gedung FTK Lantai 2 - Ruang Jaringan',
                'description' => 'Peralatan praktikum jaringan komputer, routing, switching, dan instalasi kabel LAN.',
            ],
            [
                'name' => 'Lab Embedded',
                'location' => 'Gedung FTK Lantai 2 - Ruang Sistem Tertanam',
                'description' => 'Peralatan mikrokontroler, IoT, sensor, dan pengembangan perangkat keras.',
            ],
            [
                'name' => 'Lab Elektronika',
                'location' => 'Gedung FTK Lantai 1 - Ruang Elektronika Dasar',
                'description' => 'Peralatan pengukuran listrik, rangkaian elektronika, dan penyolderan.',
            ],
            [
                'name' => 'Lab Multimedia',
                'location' => 'Gedung FTK Lantai 3 - Ruang Multimedia',
                'description' => 'Peralatan produksi video, audio, fotografi, dan dokumentasi praktikum.',
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['name' => $category['name']],
                $category
            );
        }
    }
}
