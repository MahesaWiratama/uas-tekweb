import { useCallback, useMemo, useState } from 'react';
import { ApprovalTable } from '../../components/admin/ApprovalTable';
import { PermitPreviewModal } from '../../components/admin/PermitPreviewModal';
import { RejectReasonModal } from '../../components/admin/RejectReasonModal';
import { ReturnCheckModal } from '../../components/admin/ReturnCheckModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/Skeleton';
import { BORROWING_STATUSES } from '../../constants/apiEndpoints';
import { useFetch } from '../../hooks/useFetch';
import { useBorrowStore } from '../../store/useBorrowStore';
import { useToastStore } from '../../store/useToastStore';
import { getErrorMessage } from '../../utils/apiHelper';

const STATUS_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: BORROWING_STATUSES.PENDING, label: 'Menunggu' },
  { value: BORROWING_STATUSES.APPROVED, label: 'Disetujui' },
  { value: BORROWING_STATUSES.REJECTED, label: 'Ditolak' },
  { value: BORROWING_STATUSES.RETURNED, label: 'Dikembalikan' },
];

export function Approvals() {
  const borrowings = useBorrowStore((state) => state.borrowings);
  const statusFilter = useBorrowStore((state) => state.statusFilter);
  const isSubmitting = useBorrowStore((state) => state.isSubmitting);
  const setStatusFilter = useBorrowStore((state) => state.setStatusFilter);
  const fetchBorrowings = useBorrowStore((state) => state.fetchBorrowings);
  const updateBorrowingStatus = useBorrowStore((state) => state.updateBorrowingStatus);
  const showToast = useToastStore((state) => state.showToast);

  const [previewingBorrowing, setPreviewingBorrowing] = useState(null);
  const [approvingBorrowing, setApprovingBorrowing] = useState(null);
  const [rejectingBorrowing, setRejectingBorrowing] = useState(null);
  const [returningBorrowing, setReturningBorrowing] = useState(null);

  const loadBorrowings = useCallback(async () => {
    await fetchBorrowings();
  }, [fetchBorrowings]);

  const { isLoading, error, refetch } = useFetch(loadBorrowings);

  const filteredBorrowings = useMemo(() => {
    if (statusFilter === 'all') {
      return borrowings;
    }
    return borrowings.filter((item) => item.status === statusFilter);
  }, [borrowings, statusFilter]);

  const handleConfirmApprove = async () => {
    if (!approvingBorrowing) return;
    try {
      await updateBorrowingStatus(approvingBorrowing.id, {
        status: BORROWING_STATUSES.APPROVED,
      });
      showToast({
        type: 'success',
        title: 'Pengajuan disetujui',
        message: `Peminjaman oleh ${approvingBorrowing.borrower?.name} telah disetujui.`,
      });
      setApprovingBorrowing(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menyetujui',
        message: getErrorMessage(err),
      });
    }
  };

  const handleConfirmReject = async (reason) => {
    if (!rejectingBorrowing) return;
    try {
      await updateBorrowingStatus(rejectingBorrowing.id, {
        status: BORROWING_STATUSES.REJECTED,
        rejection_reason: reason,
      });
      showToast({
        type: 'info',
        title: 'Pengajuan ditolak',
        message: `Peminjaman oleh ${rejectingBorrowing.borrower?.name} ditolak.`,
      });
      setRejectingBorrowing(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal menolak',
        message: getErrorMessage(err),
      });
    }
  };

  const handleConfirmReturn = async (returnPayload) => {
    if (!returningBorrowing) return;
    try {
      const updated = await updateBorrowingStatus(returningBorrowing.id, {
        status: BORROWING_STATUSES.RETURNED,
        ...returnPayload,
      });
      const missingCount = updated?.missing_quantity ?? 0;
      showToast({
        type: missingCount > 0 ? 'info' : 'success',
        title: missingCount > 0 ? 'Pengembalian dicatat (ada barang kurang)' : 'Alat dikembalikan',
        message:
          missingCount > 0
            ? `${returningBorrowing.equipment?.name}: kembali ${updated.returned_quantity}/${updated.borrowed_quantity} unit (${missingCount} kurang/hilang).`
            : `${returningBorrowing.equipment?.name} dikembalikan lengkap.`,
      });
      setReturningBorrowing(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Gagal memperbarui status',
        message: getErrorMessage(err),
      });
    }
  };

  const approveMessage = [
    `Setujui peminjaman ${approvingBorrowing?.equipment?.name || ''}`,
    `oleh ${approvingBorrowing?.borrower?.name || ''}?`,
  ].join(' ');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approval Peminjaman"
        description="Periksa surat izin atau KTM peminjam sebelum menyetujui atau menolak pengajuan."
      />

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <SkeletonTable rows={5} columns={6} />
      ) : filteredBorrowings.length === 0 ? (
        <EmptyState
          title="Tidak ada pengajuan pada filter ini"
          description="Coba pilih status lain untuk melihat daftar pengajuan peminjaman."
        />
      ) : (
        <ApprovalTable
          borrowings={filteredBorrowings}
          isSubmitting={isSubmitting}
          onPreviewPermit={setPreviewingBorrowing}
          onApprove={setApprovingBorrowing}
          onReject={setRejectingBorrowing}
          onMarkReturned={setReturningBorrowing}
        />
      )}

      {previewingBorrowing ? (
        <PermitPreviewModal
          key={previewingBorrowing.id}
          borrowing={previewingBorrowing}
          onClose={() => setPreviewingBorrowing(null)}
        />
      ) : null}

      <ConfirmDialog
        isOpen={Boolean(approvingBorrowing)}
        variant="primary"
        title="Setujui Pengajuan Peminjaman?"
        message={approveMessage}
        confirmLabel="Setujui Peminjaman"
        isLoading={isSubmitting}
        onConfirm={handleConfirmApprove}
        onCancel={() => setApprovingBorrowing(null)}
      />

      {rejectingBorrowing ? (
        <RejectReasonModal
          key={rejectingBorrowing.id}
          borrowing={rejectingBorrowing}
          isSubmitting={isSubmitting}
          onConfirm={handleConfirmReject}
          onCancel={() => setRejectingBorrowing(null)}
        />
      ) : null}

      {returningBorrowing ? (
        <ReturnCheckModal
          key={returningBorrowing.id}
          borrowing={returningBorrowing}
          isSubmitting={isSubmitting}
          onConfirm={handleConfirmReturn}
          onCancel={() => setReturningBorrowing(null)}
        />
      ) : null}
    </div>
  );
}
