<?php

namespace App\Http\Controllers;

use App\Models\Borrowing;
use App\Models\Category;
use App\Models\Equipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class BorrowingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Borrowing::with(['user', 'equipment.category']);

        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }

        if ($request->filled('search')) {
            $search = $request->string('search')->trim();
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

        $borrowings = $query->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $borrowings,
        ]);
    }

    public function myBorrowings(Request $request): JsonResponse
    {
        $borrowings = Borrowing::with(['equipment.category'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $borrowings,
        ]);
    }

    public function show(Request $request, Borrowing $borrowing): JsonResponse
    {
        $user = $request->user();

        if (! $user->isLaboran() && $borrowing->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Anda hanya dapat melihat transaksi milik sendiri.',
            ], Response::HTTP_FORBIDDEN);
        }

        $borrowing->load(['user', 'equipment.category']);

        return response()->json([
            'success' => true,
            'data' => $borrowing,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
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

        return response()->json([
            'success' => true,
            'message' => 'Pengajuan peminjaman berhasil dikirim dan menunggu verifikasi laboran.',
            'data' => $borrowing,
        ], Response::HTTP_CREATED);
    }

    public function updateStatus(Request $request, Borrowing $borrowing): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,rejected,returned'],
            'notes' => ['nullable', 'string'],
        ]);

        $newStatus = $validated['status'];

        $result = DB::transaction(function () use ($borrowing, $newStatus, $validated) {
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

                $equipment->increment('stock', $lockedBorrowing->quantity);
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

        return response()->json([
            'success' => true,
            'message' => "Status peminjaman berhasil diperbarui menjadi '{$newStatus}'.",
            'data' => $result['borrowing'],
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
            ],
        ]);
    }
}
