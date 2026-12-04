<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Equipment;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiCoreTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_populates_initial_users_categories_and_equipments(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseHas('users', ['email' => 'laboran@undiksha.ac.id', 'role' => 'laboran']);
        $this->assertDatabaseHas('users', ['email' => 'mahasiswa@undiksha.ac.id', 'role' => 'mahasiswa']);
        $this->assertDatabaseCount('categories', 4);
        $this->assertDatabaseCount('equipments', 10);
    }

    public function test_auth_register_login_me_and_logout_flow(): void
    {
        $registerResponse = $this->postJson('/api/register', [
            'nim_nip' => '2315091999',
            'name' => 'Mahasiswa Baru',
            'email' => 'baru@undiksha.ac.id',
            'password' => 'password123',
            'phone' => '081234567899',
        ]);

        $registerResponse->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.role', 'mahasiswa')
            ->assertJsonStructure(['data' => ['user', 'access_token', 'token_type']]);

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'baru@undiksha.ac.id',
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()
            ->assertJsonPath('success', true);

        $token = $loginResponse->json('data.access_token');

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'baru@undiksha.ac.id');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_role_authorization_and_equipment_crud(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mahasiswa = User::where('role', 'mahasiswa')->firstOrFail();
        $laboran = User::where('role', 'laboran')->firstOrFail();
        $category = Category::firstOrFail();

        // Public catalog & search
        $this->getJson('/api/equipments?search=Crimping')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Mahasiswa forbidden from creating equipment
        $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/equipments', [
                'category_id' => $category->id,
                'code_unit' => 'TEST-001',
                'name' => 'Alat Uji',
                'stock' => 5,
            ])
            ->assertForbidden();

        // Laboran can create, update, and delete equipment
        $createResponse = $this->actingAs($laboran, 'sanctum')
            ->postJson('/api/equipments', [
                'category_id' => $category->id,
                'code_unit' => 'TEST-001',
                'name' => 'Alat Uji',
                'stock' => 5,
                'condition' => 'baik',
            ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.code_unit', 'TEST-001');

        $equipmentId = $createResponse->json('data.id');

        $this->actingAs($laboran, 'sanctum')
            ->putJson("/api/equipments/{$equipmentId}", [
                'stock' => 8,
            ])
            ->assertOk()
            ->assertJsonPath('data.stock', 8);

        $this->actingAs($laboran, 'sanctum')
            ->deleteJson("/api/equipments/{$equipmentId}")
            ->assertOk();
    }

    public function test_borrowing_workflow_and_stock_updates(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mahasiswa = User::where('role', 'mahasiswa')->firstOrFail();
        $laboran = User::where('role', 'laboran')->firstOrFail();
        $equipment = Equipment::where('code_unit', 'JAR-001')->firstOrFail();
        $initialStock = $equipment->stock;

        // Mahasiswa submits borrowing request
        $borrowResponse = $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/borrowings', [
                'equipment_id' => $equipment->id,
                'quantity' => 2,
                'borrow_date' => now()->toDateString(),
                'return_date' => now()->addDays(2)->toDateString(),
                'notes' => 'Praktikum Jaringan Modul 1',
            ]);

        $borrowResponse->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $borrowingId = $borrowResponse->json('data.id');

        // Mahasiswa sees own borrowing
        $this->actingAs($mahasiswa, 'sanctum')
            ->getJson('/api/borrowings/my')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Mahasiswa cannot approve borrowing
        $this->actingAs($mahasiswa, 'sanctum')
            ->patchJson("/api/borrowings/{$borrowingId}/status", ['status' => 'approved'])
            ->assertForbidden();

        // Laboran approves borrowing -> stock decreases by 2
        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$borrowingId}/status", ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertEquals($initialStock - 2, $equipment->fresh()->stock);

        // Laboran marks returned -> stock restored
        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$borrowingId}/status", ['status' => 'returned'])
            ->assertOk()
            ->assertJsonPath('data.status', 'returned');

        $this->assertEquals($initialStock, $equipment->fresh()->stock);

        // Laboran checks dashboard stats
        $this->actingAs($laboran, 'sanctum')
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.returned_borrowings', 1);
    }
}
