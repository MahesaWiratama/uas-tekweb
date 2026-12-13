<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Equipment;
use Illuminate\Database\Seeder;

class EquipmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = Category::pluck('id', 'name');

        $equipments = [
            [
                'category_id' => $categories['Lab Jaringan'],
                'code_unit' => 'JAR-001',
                'name' => 'Tang Crimping RJ45',
                'description' => 'Alat crimping konektor RJ45 dan pemotong kabel UTP Cat5e/Cat6 untuk praktikum jaringan.',
                'stock' => 15,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Crimping_tool_TP.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Jaringan'],
                'code_unit' => 'JAR-002',
                'name' => 'LAN Cable Tester',
                'description' => 'Alat penguji koneksi pin kabel UTP straight dan cross berbasis LED indikator.',
                'stock' => 12,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Network_cable_tester_IMGP1639_smial_wp.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Jaringan'],
                'code_unit' => 'JAR-003',
                'name' => 'Router MikroTik RB941-2nD (hAP lite)',
                'description' => 'RouterBoard MikroTik 4 port Ethernet + Wireless untuk konfigurasi routing dan firewall.',
                'stock' => 10,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/MikroTik.png?width=600',
            ],
            [
                'category_id' => $categories['Lab Jaringan'],
                'code_unit' => 'JAR-004',
                'name' => 'Managed Switch 8-Port Gigabit',
                'description' => 'Switch managed 8 port mendukung VLAN tagging untuk praktikum switching jaringan.',
                'stock' => 6,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Network_switch.png?width=600',
            ],
            [
                'category_id' => $categories['Lab Embedded'],
                'code_unit' => 'EMB-001',
                'name' => 'Arduino Uno R3 Starter Kit',
                'description' => 'Board mikrokontroler Arduino Uno R3 lengkap dengan kabel USB dan breadboard.',
                'stock' => 20,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Arduino_UNO.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Embedded'],
                'code_unit' => 'EMB-002',
                'name' => 'ESP32 DevKit V1 WiFi + Bluetooth',
                'description' => 'Mikrokontroler dual-core dengan WiFi & BLE untuk praktikum Internet of Things (IoT).',
                'stock' => 18,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/ESP32_Dev_Board.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Embedded'],
                'code_unit' => 'EMB-003',
                'name' => 'Kit Sensor IoT (DHT22, Ultrasonik, Relay)',
                'description' => 'Paket sensor suhu/kelembaban DHT22, jarak HC-SR04, modul relay, dan kabel jumper.',
                'stock' => 14,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/DHT22-Temperatur-Sensor.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Elektronika'],
                'code_unit' => 'ELK-001',
                'name' => 'Multimeter Digital Auto-Range',
                'description' => 'Alat ukur tegangan AC/DC, arus, hambatan, dan kontinuitas rangkaian elektronika.',
                'stock' => 10,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Digital_multimeter.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Elektronika'],
                'code_unit' => 'ELK-002',
                'name' => 'Oscilloscope Digital 2-Channel',
                'description' => 'Osiloskop digital 2 kanal 100MHz untuk analisis bentuk gelombang sinyal.',
                'stock' => 4,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Modern_Digital_Oscilloscope.jpg?width=600',
            ],
            [
                'category_id' => $categories['Lab Multimedia'],
                'code_unit' => 'MUL-001',
                'name' => 'Kamera Mirrorless DSLR Kit + Tripod',
                'description' => 'Kamera lensa kit 18-55mm beserta tripod untuk praktikum videografi dan fotografi.',
                'stock' => 5,
                'condition' => 'baik',
                'photo_path' => 'https://commons.wikimedia.org/wiki/Special:FilePath/Nikon_DSLR_camera_D850.jpg?width=600',
            ],
        ];

        foreach ($equipments as $equipment) {
            Equipment::updateOrCreate(
                ['code_unit' => $equipment['code_unit']],
                $equipment
            );
        }
    }
}
