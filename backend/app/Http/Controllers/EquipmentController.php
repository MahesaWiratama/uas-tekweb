<?php

namespace App\Http\Controllers;

use App\Models\Equipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class EquipmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Equipment::with('category');

        if ($request->filled('search')) {
            $search = $request->string('search')->trim();
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code_unit', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        if ($request->filled('condition')) {
            $query->where('condition', $request->string('condition')->toString());
        }

        if ($request->boolean('available')) {
            $query->where('stock', '>', 0);
        }

        $equipments = $query->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'data' => $equipments,
        ]);
    }

    public function show(Equipment $equipment): JsonResponse
    {
        $equipment->load('category');

        return response()->json([
            'success' => true,
            'data' => $equipment,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'code_unit' => ['required', 'string', 'max:50', 'unique:equipments,code_unit'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'stock' => ['required', 'integer', 'min:0'],
            'condition' => ['sometimes', 'in:baik,rusak_ringan,rusak_berat,maintenance'],
            'photo_path' => ['nullable', 'string', 'max:500'],
        ]);

        $equipment = Equipment::create($validated);
        $equipment->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Alat laboratorium berhasil ditambahkan.',
            'data' => $equipment,
        ], Response::HTTP_CREATED);
    }

    public function update(Request $request, Equipment $equipment): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'code_unit' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('equipments', 'code_unit')->ignore($equipment->id)],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'condition' => ['sometimes', 'in:baik,rusak_ringan,rusak_berat,maintenance'],
            'photo_path' => ['nullable', 'string', 'max:500'],
        ]);

        $equipment->update($validated);
        $equipment->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Data alat laboratorium berhasil diperbarui.',
            'data' => $equipment,
        ]);
    }

    public function destroy(Equipment $equipment): JsonResponse
    {
        if ($equipment->borrowings()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Alat tidak dapat dihapus karena masih tercatat pada riwayat peminjaman.',
            ], Response::HTTP_CONFLICT);
        }

        $equipment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data alat laboratorium berhasil dihapus.',
        ]);
    }
}
