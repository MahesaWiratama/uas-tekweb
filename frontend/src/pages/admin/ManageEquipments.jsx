import { Plus, Sparkles } from 'lucide-react';
import { AIRecommenderModal } from '../../components/admin/AIRecommenderModal';
import { EquipmentFilters } from '../../components/admin/EquipmentFilters';
import { EquipmentModal } from '../../components/admin/EquipmentModal';
import { EquipmentTable } from '../../components/admin/EquipmentTable';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/Skeleton';
import { useEquipmentCrud } from '../../hooks/useEquipmentCrud';

const AI_BTN_CLASS = [
  'inline-flex items-center gap-2 rounded-xl border border-indigo-200',
  'bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700',
  'transition hover:bg-indigo-100',
].join(' ');
const ADD_BTN_CLASS = [
  'inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5',
  'text-sm font-semibold text-white transition hover:bg-indigo-700',
].join(' ');
const EMPTY_BTN_CLASS = [
  'rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold',
  'text-white hover:bg-indigo-700',
].join(' ');

export function ManageEquipments() {
  const {
    categories,
    filteredEquipments,
    isLoading,
    isSubmitting,
    error,
    searchQuery,
    selectedCategoryId,
    isFormOpen,
    editingEquipment,
    deletingEquipment,
    isAiModalOpen,
    setSearchQuery,
    setSelectedCategoryId,
    setDeletingEquipment,
    setIsAiModalOpen,
    refetch,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseForm,
    handleSubmitForm,
    handleConfirmDelete,
    handleUseRecommendation,
  } = useEquipmentCrud();

  const modalKey = editingEquipment?.id
    ? `edit-${editingEquipment.id}`
    : `create-${editingEquipment?.unit_code || 'new'}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Peralatan"
        description="Kelola inventaris alat laboratorium, stok, kondisi, dan foto unit."
        actions={
          <>
            <button type="button" onClick={() => setIsAiModalOpen(true)} className={AI_BTN_CLASS}>
              <Sparkles className="h-4 w-4" />
              Rekomendasi AI
            </button>
            <button type="button" onClick={handleOpenCreate} className={ADD_BTN_CLASS}>
              <Plus className="h-4 w-4" />
              Tambah Alat
            </button>
          </>
        }
      />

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
            <button type="button" onClick={handleOpenCreate} className={EMPTY_BTN_CLASS}>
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
          key={modalKey}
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
