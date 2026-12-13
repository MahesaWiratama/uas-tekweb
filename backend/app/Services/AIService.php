<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\Equipment; // Model dari Oomen
use Illuminate\Support\Facades\Log;

class AIService
{
    public function getRecommendation($modul)
    {
        // 🔥 Ambil data dari tabel equipments milik Oomen
        $daftarAlat = Equipment::select('id', 'name', 'stock')->get(); 
        
        $apiKey = env('GROQ_API_KEY');

            $prompt = "Kamu adalah asisten Laboratorium Kampus yang sangat cerdas dan paham konteks. 
                   Mahasiswa ingin melaksanakan: '{$modul}'. 
                   Berikut adalah daftar alat yang TERSEDIA di lab: " . $daftarAlat->toJson() . "
                   
                   ATURAN ANALISIS KONTEKS (IKUTI DENGAN CERMAT):
                   
                   1. ANALISIS JUDUL: Baca baik-baik judul modul. Apa fokus utamanya?
                   
                   2. JIKA FOKUS PADA KABEL/JARINGAN FISIK (Contoh: 'Kabel', 'Crimping', 'Straight', 'Cross'):
                      -> WAJIB merekomendasikan: Tang Crimping, Kabel UTP, Konektor RJ45, LAN Tester.
                      
                   3. JIKA FOKUS PADA PERANGKAT (Contoh: 'Router', 'Switch', 'Access Point'):
                      -> WAJIB merekomendasikan: Router MikroTik ATAU Managed Switch (sesuai judul).
                      -> DILARANG merekomendasikan Tang Crimping, Kabel UTP, atau LAN Tester (karena ini tidak relevan dengan konfigurasi perangkat).
                      
                   4. JIKA MODUL DI LUAR KONTEKS LAB (Contoh: Masak, Olahraga, Desain):
                      -> WAJIB MENGEMBALIKAN ARRAY KOSONG: {\"rekomendasi\": []}
                      
                   5. Pilih maksimal 3 alat yang paling relevan sesuai aturan di atas.

                   WAJIB KEMBALIKAN HANYA DALAM FORMAT JSON BERSIH TANPA TEKS LAIN:
                   {
                     \"rekomendasi\": [
                       {\"id\": 1, \"nama_alat\": \"Nama Alat\", \"jumlah_unit\": 1}
                     ]
                   }";

        $response = Http::withOptions([
            'verify' => false, // Bypass SSL
        ])->withToken($apiKey)
          ->timeout(30)
          ->post('https://api.groq.com/openai/v1/chat/completions', [
            'model' => 'openai/gpt-oss-120b', 
            'messages' => [
                ['role' => 'system', 'content' => 'You are a helpful assistant that outputs only pure JSON.'],
                ['role' => 'user', 'content' => $prompt]
            ],
            'temperature' => 0.1,
            'response_format' => ['type' => 'json_object']
        ]);

        if ($response->successful()) {
            $text = $response->json()['choices'][0]['message']['content'];
            return json_decode($text, true);
        }

        Log::error('Groq API Error: ' . $response->body());
        return null;
    }
}