<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'nim_nip' => '198801012015041001',
                'name' => 'Admin Laboran FTK',
                'email' => 'laboran@undiksha.ac.id',
                'password' => Hash::make('password123'),
                'role' => 'laboran',
                'phone' => '081234567890',
            ],
            [
                'nim_nip' => '2315091001',
                'name' => 'Oomen Mahasiswa',
                'email' => 'mahasiswa@undiksha.ac.id',
                'password' => Hash::make('password123'),
                'role' => 'mahasiswa',
                'phone' => '081234567891',
            ],
            [
                'nim_nip' => '2315091002',
                'name' => 'Ariel Mahasiswa',
                'email' => 'ariel@undiksha.ac.id',
                'password' => Hash::make('password123'),
                'role' => 'mahasiswa',
                'phone' => '081234567892',
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user
            );
        }
    }
}
