<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\AIService;

class AIController extends Controller
{
    protected $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

           public function recommend(Request $request)
    {
        $modul = $request->input('modul') ?? $request->input('module_title');

        if (empty($modul)) {
            return response()->json(['status' => 'error', 'message' => 'Parameter wajib diisi.'], 422);
        }

        $rekomendasi = $this->aiService->getRecommendation($modul);

        if ($rekomendasi) {
            // 🔥 KUNCI: Format ulang data sesuai keinginan UI Mahesa
            $formattedItems = collect($rekomendasi['rekomendasi'] ?? [])->map(function ($item) {
                return [
                    'equipment_name' => $item['nama_alat'] ?? 'Alat Tidak Diketahui',
                    'recommended_qty' => $item['jumlah_unit'] ?? 1,
                    'unit_code' => 'LAB-' . ($item['id'] ?? '00'), // Bikin kode unit dummy
                    'reason' => 'Direkomendasikan oleh AI sesuai modul praktikum.',
                ];
            })->toArray();

            return response()->json([
                'status' => 'success', 
                'data' => [
                    'module_title' => $modul,
                    'notes' => 'Berikut adalah rekomendasi alat untuk modul Anda.',
                    'items' => $formattedItems // 👈 Kirim dalam bentuk array 'items'
                ]
            ]);
        }

        return response()->json(['status' => 'error', 'message' => 'Gagal menghubungi AI'], 500);
    }
}