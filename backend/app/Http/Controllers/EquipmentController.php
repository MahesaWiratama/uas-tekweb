<?php

namespace App\Http\Controllers;

use App\Http\Resources\EquipmentResource;
use App\Models\Equipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class EquipmentController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Equipment::with('category')
            ->withSum(['borrowings as borrowed_count' => fn ($q) => $q->where('status', 'approved')], 'quantity');

        $search = $request->filled('search')
            ? $request->string('search')->trim()->toString()
            : ($request->filled('keyword') ? $request->string('keyword')->trim()->toString() : null);

        if ($search !== null && $search !== '') {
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

        $query->orderBy('name');

        if ($request->boolean('all')) {
            $equipments = $query->get();
        } else {
            $limit = max(1, min((int) $request->input('limit', $request->input('per_page', 10)), 100));
            $equipments = $query->paginate($limit);
        }

        return EquipmentResource::collection($equipments)->additional([
            'success' => true,
        ]);
    }

    public function show(Equipment $equipment): EquipmentResource
    {
        $equipment->load('category');
        $equipment->loadSum(['borrowings as borrowed_count' => fn ($q) => $q->where('status', 'approved')], 'quantity');

        return (new EquipmentResource($equipment))->additional([
            'success' => true,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if (! $request->filled('code_unit') && $request->filled('unit_code')) {
            $request->merge(['code_unit' => $request->input('unit_code')]);
        }

        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'code_unit' => ['required', 'string', 'max:50', 'unique:equipments,code_unit'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'stock' => ['required', 'integer', 'min:0'],
            'condition' => ['sometimes', 'in:baik,rusak_ringan,rusak_berat,maintenance'],
            'photo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'photo_path' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->handleEquipmentPhotoUpload($request, $validated);

        $equipment = Equipment::create($validated);
        $equipment->load('category');

        return (new EquipmentResource($equipment))
            ->additional([
                'success' => true,
                'message' => 'Alat laboratorium berhasil ditambahkan.',
            ])
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(Request $request, Equipment $equipment): EquipmentResource
    {
        if (! $request->filled('code_unit') && $request->filled('unit_code')) {
            $request->merge(['code_unit' => $request->input('unit_code')]);
        }

        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'code_unit' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('equipments', 'code_unit')->ignore($equipment->id)],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'condition' => ['sometimes', 'in:baik,rusak_ringan,rusak_berat,maintenance'],
            'photo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'photo_path' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->handleEquipmentPhotoUpload($request, $validated);

        $equipment->update($validated);
        $equipment->load('category');
        $equipment->loadSum(['borrowings as borrowed_count' => fn ($q) => $q->where('status', 'approved')], 'quantity');

        return (new EquipmentResource($equipment))->additional([
            'success' => true,
            'message' => 'Data alat laboratorium berhasil diperbarui.',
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

    /**
     * @param array<string, mixed> $validated
     */
    private function handleEquipmentPhotoUpload(Request $request, array &$validated): void
    {
        unset($validated['photo']);

        if ($request->hasFile('photo')) {
            $validated['photo_path'] = $request->file('photo')->store('equipments', 'public');
        }
    }
}
