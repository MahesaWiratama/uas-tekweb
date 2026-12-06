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
        $permitFileUrl = null;
        if ($this->permit_file_path) {
            $permitFileUrl = str_starts_with($this->permit_file_path, 'http')
                ? $this->permit_file_path
                : url('storage/' . ltrim($this->permit_file_path, '/'));
        }

        $userData = $this->whenLoaded('user', fn () => [
            'id' => $this->user->id,
            'nim_nip' => $this->user->nim_nip,
            'nim' => $this->user->nim_nip,
            'name' => $this->user->name,
            'email' => $this->user->email,
            'role' => $this->user->role,
            'phone' => $this->user->phone,
        ]);

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'equipment_id' => $this->equipment_id,
            'quantity' => (int) $this->quantity,
            'borrow_date' => $this->borrow_date?->format('Y-m-d'),
            'return_date' => $this->return_date?->format('Y-m-d'),
            'status' => $this->status,
            'permit_file_path' => $this->permit_file_path,
            'permit_file_url' => $permitFileUrl,
            'notes' => $this->notes,
            'purpose' => $this->notes,
            'rejection_reason' => $this->status === 'rejected' ? $this->notes : null,
            'user' => $userData,
            'borrower' => $userData,
            'equipment' => $this->whenLoaded('equipment', fn () => new EquipmentResource($this->equipment)),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
