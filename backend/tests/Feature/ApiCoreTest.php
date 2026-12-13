<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Equipment;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

    public function test_auth_register_login_me_profile_and_logout_flow(): void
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
            ->assertJsonPath('user.role', 'mahasiswa')
            ->assertJsonPath('data.user.role', 'mahasiswa')
            ->assertJsonStructure(['token', 'token_type', 'user', 'data' => ['user', 'token', 'access_token', 'token_type']]);

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'baru@undiksha.ac.id',
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()
            ->assertJsonPath('success', true);

        $token = $loginResponse->json('token');

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'baru@undiksha.ac.id');

        $this->withToken($token)
            ->getJson('/api/profile')
            ->assertOk()
            ->assertJsonPath('user.email', 'baru@undiksha.ac.id');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_role_authorization_equipment_crud_pagination_and_nested_category_route(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mahasiswa = User::where('role', 'mahasiswa')->firstOrFail();
        $laboran = User::where('role', 'laboran')->firstOrFail();
        $category = Category::where('name', 'Lab Jaringan')->firstOrFail();

        // Public catalog with pagination & keyword/search filter
        $this->getJson('/api/equipments?page=1&limit=4')
            ->assertOk()
            ->assertJsonCount(4, 'data')
            ->assertJsonPath('meta.per_page', 4)
            ->assertJsonPath('meta.total', 10)
            ->assertJsonStructure(['data' => [['id', 'code_unit', 'unit_code', 'photo_url', 'borrowed_count', 'category']], 'links', 'meta']);

        $this->getJson('/api/equipments?keyword=Crimping')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Nested category equipments route
        $this->getJson("/api/categories/{$category->id}/equipments")
            ->assertOk()
            ->assertJsonCount(4, 'data');

        // Mahasiswa forbidden from creating equipment
        $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/equipments', [
                'category_id' => $category->id,
                'code_unit' => 'TEST-001',
                'name' => 'Alat Uji',
                'stock' => 5,
            ])
            ->assertForbidden();

        // Laboran can create (supports unit_code alias), update, and delete equipment
        $createResponse = $this->actingAs($laboran, 'sanctum')
            ->postJson('/api/equipments', [
                'category_id' => $category->id,
                'unit_code' => 'TEST-001',
                'name' => 'Alat Uji',
                'stock' => 5,
                'condition' => 'baik',
                'photo_path' => 'equipments/test.jpg',
            ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.code_unit', 'TEST-001')
            ->assertJsonPath('data.unit_code', 'TEST-001');

        $this->assertStringContainsString('/storage/equipments/test.jpg', $createResponse->json('data.photo_url'));

        $equipmentId = $createResponse->json('data.id');

        $this->actingAs($laboran, 'sanctum')
            ->putJson("/api/equipments/{$equipmentId}", [
                'stock' => 8,
            ])
            ->assertOk()
            ->assertJsonPath('data.stock', 8);

        // Laboran can also update equipment photo with multipart file upload (_method=PUT)
        Storage::fake('public');
        $photoFile = UploadedFile::fake()->create('alat.jpg', 100, 'image/jpeg');
        $uploadResponse = $this->actingAs($laboran, 'sanctum')
            ->post("/api/equipments/{$equipmentId}", [
                '_method' => 'PUT',
                'photo' => $photoFile,
            ], ['Accept' => 'application/json'])
            ->assertOk();

        $storedPhotoPath = $uploadResponse->json('data.photo_path');
        $this->assertNotEmpty($storedPhotoPath);
        Storage::disk('public')->assertExists($storedPhotoPath);

        $this->actingAs($laboran, 'sanctum')
            ->deleteJson("/api/equipments/{$equipmentId}")
            ->assertOk();
    }

    public function test_borrowing_workflow_stock_updates_and_rejection_reason(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mahasiswa = User::where('role', 'mahasiswa')->firstOrFail();
        $laboran = User::where('role', 'laboran')->firstOrFail();
        $equipment = Equipment::where('code_unit', 'JAR-001')->firstOrFail();
        $initialStock = $equipment->stock;

        // Mahasiswa submits borrowing request using purpose alias
        $borrowResponse = $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/borrowings', [
                'equipment_id' => $equipment->id,
                'quantity' => 2,
                'borrow_date' => now()->toDateString(),
                'return_date' => now()->addDays(2)->toDateString(),
                'purpose' => 'Praktikum Jaringan Modul 1',
            ]);

        $borrowResponse->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.purpose', 'Praktikum Jaringan Modul 1')
            ->assertJsonPath('data.borrower.email', $mahasiswa->email);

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

        // Laboran approves borrowing -> stock decreases by 2 & borrowed_count becomes 2
        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$borrowingId}/status", ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertEquals($initialStock - 2, $equipment->fresh()->stock);

        $this->getJson("/api/equipments/{$equipment->id}")
            ->assertOk()
            ->assertJsonPath('data.borrowed_count', 2);

        // Laboran marks returned -> stock restored
        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$borrowingId}/status", ['status' => 'returned'])
            ->assertOk()
            ->assertJsonPath('data.status', 'returned');

        $this->assertEquals($initialStock, $equipment->fresh()->stock);

        // Second request rejected with rejection_reason
        $secondBorrow = $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/borrowings', [
                'equipment_id' => $equipment->id,
                'quantity' => 1,
                'borrow_date' => now()->toDateString(),
                'return_date' => now()->addDays(1)->toDateString(),
            ])->assertCreated();

        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$secondBorrow->json('data.id')}/status", [
                'status' => 'rejected',
                'rejection_reason' => 'Surat izin belum dilampirkan.',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'rejected')
            ->assertJsonPath('data.rejection_reason', 'Surat izin belum dilampirkan.');

        // Laboran checks dashboard stats
        $this->actingAs($laboran, 'sanctum')
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.returned_borrowings', 1)
            ->assertJsonPath('data.shortage_returns', 0)
            ->assertJsonPath('data.missing_units', 0);
    }

    public function test_return_checklist_tracks_missing_items_and_stock_accurately(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mahasiswa = User::where('role', 'mahasiswa')->firstOrFail();
        $laboran = User::where('role', 'laboran')->firstOrFail();
        $equipment = Equipment::where('code_unit', 'JAR-001')->firstOrFail();
        $initialStock = $equipment->stock;

        // First borrowing: 5 units borrowed, only 3 returned (2 lost)
        $shortageBorrow = $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/borrowings', [
                'equipment_id' => $equipment->id,
                'quantity' => 5,
                'borrow_date' => now()->toDateString(),
                'return_date' => now()->addDays(2)->toDateString(),
                'purpose' => 'Praktikum Routing',
            ])->assertCreated();

        $shortageId = $shortageBorrow->json('data.id');

        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$shortageId}/status", ['status' => 'approved'])
            ->assertOk();

        $this->assertEquals($initialStock - 5, $equipment->fresh()->stock);

        // Reject returning more units than borrowed
        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$shortageId}/status", [
                'status' => 'returned',
                'returned_quantity' => 6,
            ])
            ->assertUnprocessable();

        // Mark partial return with condition attachment: 3 returned, 2 missing
        Storage::fake('public');
        $attachment = UploadedFile::fake()->create('bukti-kondisi.jpg', 120, 'image/jpeg');

        $returnResponse = $this->actingAs($laboran, 'sanctum')
            ->post("/api/borrowings/{$shortageId}/status", [
                'status' => 'returned',
                'returned_quantity' => 3,
                'return_condition' => 'rusak_ringan',
                'return_notes' => '2 unit hilang saat praktikum.',
                'return_attachment' => $attachment,
            ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.status', 'returned')
            ->assertJsonPath('data.borrowed_quantity', 5)
            ->assertJsonPath('data.returned_quantity', 3)
            ->assertJsonPath('data.missing_quantity', 2)
            ->assertJsonPath('data.has_missing_items', true)
            ->assertJsonPath('data.return_status', 'kurang')
            ->assertJsonPath('data.return_condition', 'rusak_ringan')
            ->assertJsonPath('data.return_notes', '2 unit hilang saat praktikum.');

        $storedAttachmentPath = $returnResponse->json('data.return_attachment_path');
        $this->assertNotEmpty($storedAttachmentPath);
        Storage::disk('public')->assertExists($storedAttachmentPath);

        // Stock only recovers the 3 returned units, not the 2 lost units
        $this->assertEquals($initialStock - 2, $equipment->fresh()->stock);

        // Second borrowing: complete return (1 of 1)
        $completeBorrow = $this->actingAs($mahasiswa, 'sanctum')
            ->postJson('/api/borrowings', [
                'equipment_id' => $equipment->id,
                'quantity' => 1,
                'borrow_date' => now()->toDateString(),
                'return_date' => now()->addDays(1)->toDateString(),
            ])->assertCreated();

        $completeId = $completeBorrow->json('data.id');

        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$completeId}/status", ['status' => 'approved'])
            ->assertOk();

        $this->actingAs($laboran, 'sanctum')
            ->patchJson("/api/borrowings/{$completeId}/status", ['status' => 'returned'])
            ->assertOk()
            ->assertJsonPath('data.returned_quantity', 1)
            ->assertJsonPath('data.missing_quantity', 0)
            ->assertJsonPath('data.return_status', 'lengkap');

        // Return list endpoint shows all returned items and filters shortages
        $this->actingAs($laboran, 'sanctum')
            ->getJson('/api/returns')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('summary.total_returned_transactions', 2)
            ->assertJsonPath('summary.shortage_transactions', 1)
            ->assertJsonPath('summary.total_missing_units', 2);

        $this->actingAs($laboran, 'sanctum')
            ->getJson('/api/returns?shortage_only=true')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $shortageId)
            ->assertJsonPath('data.0.missing_quantity', 2);

        $this->actingAs($laboran, 'sanctum')
            ->getJson('/api/dashboard/stats')
            ->assertOk()
            ->assertJsonPath('data.shortage_returns', 1)
            ->assertJsonPath('data.missing_units', 2);
    }
}
