<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Http\Resources\EquipmentResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class CategoryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::withCount('equipments')
            ->orderBy('name')
            ->get();

        return CategoryResource::collection($categories)->additional([
            'success' => true,
        ]);
    }

    public function show(Category $category): CategoryResource
    {
        $category->loadCount('equipments');
        $category->load('equipments');

        return (new CategoryResource($category))->additional([
            'success' => true,
        ]);
    }

    public function equipments(Request $request, Category $category): AnonymousResourceCollection
    {
        $limit = max(1, min((int) $request->input('limit', $request->input('per_page', 10)), 100));

        $query = $category->equipments()
            ->with('category')
            ->withSum(['borrowings as borrowed_count' => fn ($q) => $q->where('status', 'approved')], 'quantity')
            ->orderBy('name');

        $equipments = $request->boolean('all')
            ? $query->get()
            : $query->paginate($limit);

        return EquipmentResource::collection($equipments)->additional([
            'success' => true,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:categories,name'],
            'location' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $category = Category::create($validated);

        return (new CategoryResource($category))
            ->additional([
                'success' => true,
                'message' => 'Kategori laboratorium berhasil ditambahkan.',
            ])
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(Request $request, Category $category): CategoryResource
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('categories', 'name')->ignore($category->id)],
            'location' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $category->update($validated);

        return (new CategoryResource($category))->additional([
            'success' => true,
            'message' => 'Kategori laboratorium berhasil diperbarui.',
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->equipments()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki data alat laboratorium.',
            ], Response::HTTP_CONFLICT);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kategori laboratorium berhasil dihapus.',
        ]);
    }
}
