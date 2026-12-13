<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BorrowingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $permitFileUrl = $this->resolveStorageUrl($this->permit_file_path);
        $returnAttachmentUrl = $this->resolveStorageUrl($this->return_attachment_path);

        $userData = $this->whenLoaded('user', fn () => [
            'id' => $this->user->id,
            'nim_nip' => $this->user->nim_nip,
            'nim' => $this->user->nim_nip,
            'name' => $this->user->name,
            'email' => $this->user->email,
            'role' => $this->user->role,
            'phone' => $this->user->phone,
        ]);

        $borrowedQty = (int) $this->quantity;
        $returnedQty = $this->returned_quantity !== null ? (int) $this->returned_quantity : null;
        $missingQty = (int) ($this->missing_quantity ?? 0);
        $returnStatus = $this->status === 'returned'
            ? ($missingQty > 0 ? 'kurang' : 'lengkap')
            : null;

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'equipment_id' => $this->equipment_id,
            'quantity' => $borrowedQty,
            'borrowed_quantity' => $borrowedQty,
            'returned_quantity' => $returnedQty,
            'missing_quantity' => $missingQty,
            'has_missing_items' => $missingQty > 0,
            'return_status' => $returnStatus,
            'return_condition' => $this->return_condition,
            'borrow_date' => $this->borrow_date?->format('Y-m-d'),
            'return_date' => $this->return_date?->format('Y-m-d'),
            'returned_at' => $this->returned_at?->toIso8601String(),
            'status' => $this->status,
            'permit_file_path' => $this->permit_file_path,
            'permit_file_url' => $permitFileUrl,
            'notes' => $this->notes,
            'return_notes' => $this->return_notes,
            'return_attachment_path' => $this->return_attachment_path,
            'return_attachment_url' => $returnAttachmentUrl,
            'purpose' => $this->notes,
            'rejection_reason' => $this->status === 'rejected' ? $this->notes : null,
            'user' => $userData,
            'borrower' => $userData,
            'equipment' => $this->whenLoaded('equipment', fn () => new EquipmentResource($this->equipment)),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }

    private function resolveStorageUrl(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        return str_starts_with($path, 'http')
            ? $path
            : url('storage/' . ltrim($path, '/'));
    }
}
