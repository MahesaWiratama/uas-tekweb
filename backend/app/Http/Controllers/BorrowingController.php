<?php

namespace App\Http\Controllers;

use App\Http\Resources\BorrowingResource;
use App\Models\Borrowing;
use App\Models\Category;
use App\Models\Equipment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class BorrowingController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Borrowing::with(['user', 'equipment.category']);

        if ($request->filled('status') && $request->string('status')->toString() !== 'all') {
            $query->where('status', $request->string('status')->toString());
        }

        $this->applySearchAndShortageFilters($query, $request);
        $query->latest();

        return BorrowingResource::collection($this->paginateBorrowings($query, $request))->additional([
            'success' => true,
        ]);
    }

    /**
     * List pengembalian barang untuk mencocokkan jumlah dipinjam vs dikembalikan dan melacak barang kurang/hilang.
     */
    public function returns(Request $request): AnonymousResourceCollection
    {
        $query = Borrowing::with(['user', 'equipment.category'])
            ->where('status', 'returned');

        $this->applySearchAndShortageFilters($query, $request);
        $query->orderByDesc('returned_at')->latest();

        $summaryBase = Borrowing::where('status', 'returned');

        return BorrowingResource::collection($this->paginateBorrowings($query, $request))->additional([
            'success' => true,
            'summary' => [
                'total_returned_transactions' => (clone $summaryBase)->count(),
                'shortage_transactions' => (clone $summaryBase)->withMissingItems()->count(),
                'total_missing_units' => (int) (clone $summaryBase)->sum('missing_quantity'),
            ],
        ]);
    }

    public function myBorrowings(Request $request): AnonymousResourceCollection
    {
        $borrowings = Borrowing::with(['user', 'equipment.category'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return BorrowingResource::collection($borrowings)->additional([
            'success' => true,
        ]);
    }

    public function show(Request $request, Borrowing $borrowing): JsonResponse|BorrowingResource
    {
        $user = $request->user();

        if (! $user->isLaboran() && $borrowing->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Anda hanya dapat melihat transaksi milik sendiri.',
            ], Response::HTTP_FORBIDDEN);
        }

        $borrowing->load(['user', 'equipment.category']);

        return (new BorrowingResource($borrowing))->additional([
            'success' => true,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if (! $request->filled('notes') && $request->filled('purpose')) {
            $request->merge(['notes' => $request->input('purpose')]);
        }

        $validated = $request->validate([
            'equipment_id' => ['required', 'integer', 'exists:equipments,id'],
            'quantity' => ['sometimes', 'integer', 'min:1'],
            'borrow_date' => ['required', 'date', 'after_or_equal:today'],
            'return_date' => ['required', 'date', 'after_or_equal:borrow_date'],
            'permit_file_path' => ['nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string'],
        ]);

        $quantity = $validated['quantity'] ?? 1;
        $equipment = Equipment::findOrFail($validated['equipment_id']);

        if ($equipment->stock < $quantity) {
            return response()->json([
                'success' => false,
                'message' => "Stok alat tidak mencukupi. Stok tersedia saat ini: {$equipment->stock}.",
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $borrowing = Borrowing::create([
            'user_id' => $request->user()->id,
            'equipment_id' => $equipment->id,
            'quantity' => $quantity,
            'borrow_date' => $validated['borrow_date'],
            'return_date' => $validated['return_date'],
            'status' => 'pending',
            'permit_file_path' => $validated['permit_file_path'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        $borrowing->load(['user', 'equipment.category']);

        return (new BorrowingResource($borrowing))
            ->additional([
                'success' => true,
                'message' => 'Pengajuan peminjaman berhasil dikirim dan menunggu verifikasi laboran.',
            ])
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function updateStatus(Request $request, Borrowing $borrowing): JsonResponse|BorrowingResource
    {
        if (! $request->filled('notes') && $request->filled('rejection_reason')) {
            $request->merge(['notes' => $request->input('rejection_reason')]);
        }

        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected,returned'],
            'notes' => ['nullable', 'string'],
            'returned_quantity' => ['nullable', 'integer', 'min:0'],
            'return_condition' => ['nullable', 'in:baik,rusak_ringan,rusak_berat,hilang'],
            'return_notes' => ['nullable', 'string'],
            'return_attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:4096'],
            'return_attachment_path' => ['nullable', 'string', 'max:500'],
        ]);

        $newStatus = $validated['status'];
        $attachmentFile = $request->file('return_attachment');

        $result = DB::transaction(function () use ($borrowing, $newStatus, $validated, $attachmentFile) {
            $lockedBorrowing = Borrowing::lockForUpdate()->findOrFail($borrowing->id);
            $equipment = Equipment::lockForUpdate()->findOrFail($lockedBorrowing->equipment_id);

            $currentStatus = $lockedBorrowing->status;

            if ($currentStatus === $newStatus) {
                return [
                    'error' => "Status peminjaman sudah '{$newStatus}'.",
                    'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
                ];
            }

            if ($newStatus === 'approved') {
                if ($currentStatus !== 'pending') {
                    return [
                        'error' => "Hanya pengajuan berstatus 'pending' yang dapat disetujui.",
                        'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
                    ];
                }

                if ($equipment->stock < $lockedBorrowing->quantity) {
                    return [
                        'error' => "Stok alat tidak mencukupi untuk disetujui. Stok tersedia: {$equipment->stock}.",
                        'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
                    ];
                }

                $equipment->decrement('stock', $lockedBorrowing->quantity);
            } elseif ($newStatus === 'rejected') {
                if ($currentStatus !== 'pending') {
                    return [
                        'error' => "Hanya pengajuan berstatus 'pending' yang dapat ditolak.",
                        'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
                    ];
                }
            } elseif ($newStatus === 'returned') {
                if ($currentStatus !== 'approved') {
                    return [
                        'error' => "Hanya peminjaman berstatus 'approved' yang dapat ditandai sudah dikembalikan.",
                        'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
                    ];
                }

                $returnError = $this->applyReturnTracking(
                    $lockedBorrowing,
                    $equipment,
                    $validated,
                    $attachmentFile,
                );
                if ($returnError !== null) {
                    return $returnError;
                }
            }

            $lockedBorrowing->status = $newStatus;
            if (array_key_exists('notes', $validated)) {
                $lockedBorrowing->notes = $validated['notes'];
            }
            $lockedBorrowing->save();

            return [
                'borrowing' => $lockedBorrowing->load(['user', 'equipment.category']),
            ];
        });

        if (isset($result['error'])) {
            return response()->json([
                'success' => false,
                'message' => $result['error'],
            ], $result['code']);
        }

        return (new BorrowingResource($result['borrowing']))->additional([
            'success' => true,
            'message' => "Status peminjaman berhasil diperbarui menjadi '{$newStatus}'.",
        ]);
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'total_categories' => Category::count(),
                'total_equipments' => Equipment::count(),
                'total_available_stock' => (int) Equipment::sum('stock'),
                'pending_approvals' => Borrowing::where('status', 'pending')->count(),
                'active_borrowings' => Borrowing::where('status', 'approved')->count(),
                'borrowed_units' => (int) Borrowing::where('status', 'approved')->sum('quantity'),
                'returned_borrowings' => Borrowing::where('status', 'returned')->count(),
                'shortage_returns' => Borrowing::where('status', 'returned')->withMissingItems()->count(),
                'missing_units' => (int) Borrowing::where('status', 'returned')->sum('missing_quantity'),
            ],
        ]);
    }

    private function applySearchAndShortageFilters(Builder $query, Request $request): void
    {
        if ($request->boolean('shortage_only') || $request->boolean('has_missing')) {
            $query->withMissingItems();
        }

        $returnStatus = $request->string('return_status')->toString();
        if ($returnStatus === 'kurang') {
            $query->withMissingItems();
        } elseif ($returnStatus === 'lengkap') {
            $query->where('status', 'returned')->where('missing_quantity', 0);
        }

        if ($request->filled('return_condition') && $request->string('return_condition')->toString() !== 'all') {
            $query->where('return_condition', $request->string('return_condition')->toString());
        }

        $search = $request->filled('search')
            ? $request->string('search')->trim()->toString()
            : ($request->filled('keyword') ? $request->string('keyword')->trim()->toString() : null);

        if ($search !== null && $search !== '') {
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                        ->orWhere('nim_nip', 'like', "%{$search}%");
                })->orWhereHas('equipment', function ($eq) use ($search) {
                    $eq->where('name', 'like', "%{$search}%")
                        ->orWhere('code_unit', 'like', "%{$search}%");
                });
            });
        }
    }

    /**
     * @return Collection<int, Borrowing>|LengthAwarePaginator
     */
    private function paginateBorrowings(Builder $query, Request $request): Collection|LengthAwarePaginator
    {
        if ($request->boolean('all')) {
            return $query->get();
        }

        $limit = max(1, min((int) $request->input('limit', $request->input('per_page', 10)), 100));

        return $query->paginate($limit);
    }

    /**
     * Hitung selisih barang dikembalikan vs dipinjam dan pulihkan stok sesuai unit yang benar-benar kembali.
     *
     * @param array<string, mixed> $validated
     * @return array{error: string, code: int}|null
     */
    private function applyReturnTracking(
        Borrowing $lockedBorrowing,
        Equipment $equipment,
        array $validated,
        ?UploadedFile $attachmentFile = null,
    ): ?array {
        $borrowedQty = (int) $lockedBorrowing->quantity;
        $returnedQty = array_key_exists('returned_quantity', $validated) && $validated['returned_quantity'] !== null
            ? (int) $validated['returned_quantity']
            : $borrowedQty;

        if ($returnedQty > $borrowedQty) {
            return [
                'error' => "Jumlah barang dikembalikan ({$returnedQty}) melebihi jumlah dipinjam ({$borrowedQty}).",
                'code' => Response::HTTP_UNPROCESSABLE_ENTITY,
            ];
        }

        if ($returnedQty > 0) {
            $equipment->increment('stock', $returnedQty);
        }

        $missingQty = $borrowedQty - $returnedQty;
        $lockedBorrowing->returned_quantity = $returnedQty;
        $lockedBorrowing->missing_quantity = $missingQty;
        $lockedBorrowing->return_condition = $validated['return_condition']
            ?? ($missingQty > 0 ? 'hilang' : 'baik');
        $lockedBorrowing->returned_at = now();

        if (array_key_exists('return_notes', $validated)) {
            $lockedBorrowing->return_notes = $validated['return_notes'];
        }

        if ($attachmentFile !== null) {
            $lockedBorrowing->return_attachment_path = $attachmentFile->store('returns', 'public');
        } elseif (! empty($validated['return_attachment_path'])) {
            $lockedBorrowing->return_attachment_path = $validated['return_attachment_path'];
        }

        return null;
    }
}
