import { useCallback, useMemo, useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { AIRecommenderModal } from '../../components/admin/AIRecommenderModal';
import { EquipmentFilters } from '../../components/admin/EquipmentFilters';
import { EquipmentModal } from '../../components/admin/EquipmentModal';
import { EquipmentTable } from '../../components/admin/EquipmentTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { SkeletonTable } from '../../components/common/Skeleton';
import { useFetch } from '../../hooks/useFetch';
import { useEquipmentStore } from '../../store/useEquipmentStore';
import { useToastStore } from '../../store/useToastStore';
import { getErrorMessage } from '../../utils/apiHelper';

export function ManageEquipments() {
  const equipments = useEquipmentStore((state) => state.equipments);
  const categories = useEquipmentStore((state) => state.categories);
  const isSubmitting = useEquipmentStore((state) => state.isSubmitting);
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments);
  const createEquipment = useEquipmentStore((state) => state.createEquipment);
  const updateEquipment = useEquipmentStore((state) => state.updateEquipment);
  const deleteEquipment = useEquipmentStore((state) => state.deleteEquipment);
  const showToast = useToastStore((state) => state.showToast);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [deletingEquipment, setDeletingEquipment] = useState(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const loadEquipments = useCallback(async () => {
    await fetchEquipments();
  }, [fetchEquipments]);
  const { isLoading, error, refetch } = useFetch(loadEquipments);

  const filteredEquipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return equipments.filter((item) => {
      const matchesCategory =
        selectedCategoryId === 'all' || String(item.category_id) === selectedCategoryId;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.unit_code.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [equipments, searchQuery, selectedCategoryId]);

  const handleOpenCreate = () => {
    setEditingEquipment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (equipment) => {
    setEditingEquipment(equipment);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEquipment(null);
  };

  const handleSubmitForm = async (payload) => {
    try {
      const isEditing = Boolean(editingEquipment?.id);
      if (isEditing) {
        await updateEquipment(editingEquipment.id, payload);
      } else {
        await createEquipment(payload);
      }
      showToast({
        type: 'success',
        title: isEditing ? 'Berhasil diubah' : 'Berhasil ditambahkan',
        message: `Data "${payload.name}" telah disimpan.`,
      });
      handleCloseForm();
    } catch (err) {
      showToast({ type: 'error', title: 'Gagal menyimpan', message: getErrorMessage(err) });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEquipment) return;
    try {
      await deleteEquipment(deletingEquipment.id);
      showToast({
        type: 'success',
        title: 'Alat dihapus',
        message: `"${deletingEquipment.name}" telah dihapus dari daftar.`,
      });
      setDeletingEquipment(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Gagal menghapus', message: getErrorMessage(err) });
    }
  };

  const handleUseRecommendation = (item) => {
    setIsAiModalOpen(false);
    setEditingEquipment({
      unit_code: item.unit_code,
      name: item.equipment_name,
      stock: item.recommended_qty,
      condition: 'Baik',
    });
    setIsFormOpen(true);
    showToast({
      type: 'info',
      title: 'Form diisi dari AI',
      message: `Lengkapi kategori atau foto untuk "${item.equipment_name}".`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Data Peralatan</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola inventaris alat laboratorium, stok, kondisi, dan foto unit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Sparkles className="h-4 w-4" />
            Rekomendasi AI
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Alat
          </button>
        </div>
      </div>

      <EquipmentFilters
        searchQuery={searchQuery}
        selectedCategoryId={selectedCategoryId}
        categories={categories}
        onSearchChange={setSearchQuery}
        onCategoryChange={setSelectedCategoryId}
      />

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <SkeletonTable rows={5} columns={6} />
      ) : filteredEquipments.length === 0 ? (
        <EmptyState
          title="Peralatan tidak ditemukan"
          description="Ubah kata kunci pencarian atau tambah peralatan laboratorium baru."
          action={
            <button
              type="button"
              onClick={handleOpenCreate}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Tambah Alat Pertama
            </button>
          }
        />
      ) : (
        <EquipmentTable
          equipments={filteredEquipments}
          onEdit={handleOpenEdit}
          onDelete={setDeletingEquipment}
        />
      )}

      {isFormOpen ? (
        <EquipmentModal
          key={editingEquipment?.id ? `edit-${editingEquipment.id}` : `create-${editingEquipment?.unit_code || 'new'}`}
          equipment={editingEquipment}
          categories={categories}
          isSubmitting={isSubmitting}
          onClose={handleCloseForm}
          onSubmit={handleSubmitForm}
        />
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(deletingEquipment)}
        title="Hapus Peralatan?"
        message={`Data "${deletingEquipment?.name || ''}" akan dihapus permanen dari katalog.`}
        confirmLabel="Hapus Alat"
        isLoading={isSubmitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEquipment(null)}
      />

      {isAiModalOpen ? (
        <AIRecommenderModal
          onClose={() => setIsAiModalOpen(false)}
          onUseRecommendation={handleUseRecommendation}
        />
      ) : null}
    </div>
  );
}
