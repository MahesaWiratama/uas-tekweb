<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EquipmentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $photoUrl = null;
        if ($this->photo_path) {
            $photoUrl = str_starts_with($this->photo_path, 'http')
                ? $this->photo_path
                : url('storage/' . ltrim($this->photo_path, '/'));
        }

        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'code_unit' => $this->code_unit,
            'unit_code' => $this->code_unit,
            'name' => $this->name,
            'description' => $this->description,
            'stock' => (int) $this->stock,
            'borrowed_count' => (int) ($this->borrowed_count ?? 0),
            'condition' => $this->condition,
            'photo_path' => $this->photo_path,
            'photo_url' => $photoUrl,
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'location' => $this->category->location,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
