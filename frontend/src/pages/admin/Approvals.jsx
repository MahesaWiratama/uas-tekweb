import { useCallback } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { SkeletonTable } from '../../components/common/Skeleton';
import { useFetch } from '../../hooks/useFetch';
import { useBorrowStore } from '../../store/useBorrowStore';
import { formatDate } from '../../utils/formatDate';

export function Approvals() {
  const borrowings = useBorrowStore((state) => state.borrowings);
  const fetchBorrowings = useBorrowStore((state) => state.fetchBorrowings);

  const loadBorrowings = useCallback(async () => {
    await fetchBorrowings();
  }, [fetchBorrowings]);

  const { isLoading, error, refetch } = useFetch(loadBorrowings);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Approval Peminjaman
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kerangka Tahap 1 — daftar pengajuan peminjaman dari data dummy.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600">
          <ClipboardCheck className="h-4 w-4 text-indigo-600" />
          Preview berkas &amp; aksi Setujui/Tolak hadir di Tahap 2
        </span>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <SkeletonTable rows={4} columns={5} />
      ) : borrowings.length === 0 ? (
        <EmptyState
          title="Belum ada pengajuan peminjaman"
          description="Semua pengajuan peminjaman mahasiswa akan tampil di tabel ini."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Tanggal Kembali</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {borrowings.map((borrowing) => (
                <tr key={borrowing.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">
                      {borrowing.borrower?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {borrowing.borrower?.nim}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {borrowing.equipment?.name} ({borrowing.quantity} unit)
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(borrowing.borrow_date)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(borrowing.return_date)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={borrowing.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
