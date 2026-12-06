import { useCallback, useState } from 'react';
import { Clock, Package, Sparkles, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AIRecommenderModal } from '../../components/admin/AIRecommenderModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton, SkeletonTable } from '../../components/common/Skeleton';
import { BORROWING_STATUSES } from '../../constants/apiEndpoints';
import { useFetch } from '../../hooks/useFetch';
import { useBorrowStore } from '../../store/useBorrowStore';
import { useEquipmentStore } from '../../store/useEquipmentStore';
import { formatDate } from '../../utils/formatDate';

export function Dashboard() {
  const equipments = useEquipmentStore((state) => state.equipments);
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments);
  const borrowings = useBorrowStore((state) => state.borrowings);
  const fetchBorrowings = useBorrowStore((state) => state.fetchBorrowings);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const loadDashboardData = useCallback(async () => {
    await Promise.all([fetchEquipments(), fetchBorrowings()]);
  }, [fetchEquipments, fetchBorrowings]);

  const { isLoading, error, refetch } = useFetch(loadDashboardData);

  const totalEquipments = equipments.length;
  const totalBorrowedUnits = equipments.reduce(
    (total, item) => total + Number(item.borrowed_count || 0),
    0,
  );
  const pendingCount = borrowings.filter(
    (item) => item.status === BORROWING_STATUSES.PENDING,
  ).length;
  const recentBorrowings = borrowings.slice(0, 5);

  const summaryCards = [
    {
      label: 'Total Jenis Alat',
      value: totalEquipments,
      icon: Package,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Unit Sedang Dipinjam',
      value: totalBorrowedUnits,
      icon: Wrench,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Menunggu Approval',
      value: pendingCount,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Laboran
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ringkasan inventaris alat laboratorium dan pengajuan peminjaman terbaru.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAiModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
        >
          <Sparkles className="h-4 w-4" />
          Rekomendasi AI
        </button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-3 h-8 w-16" />
                  </div>
                ))
              : summaryCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">
                          {card.label}
                        </span>
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-3 text-3xl font-bold text-slate-900">
                        {card.value}
                      </p>
                    </div>
                  );
                })}
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Pengajuan Terbaru
              </h2>
              <Link
                to="/admin/approvals"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                Kelola semua approval
              </Link>
            </div>

            {isLoading ? (
              <SkeletonTable rows={3} columns={4} />
            ) : recentBorrowings.length === 0 ? (
              <EmptyState
                title="Belum ada pengajuan peminjaman"
                description="Pengajuan baru dari mahasiswa akan muncul di sini."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Peminjam</th>
                      <th className="px-4 py-3">Alat</th>
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBorrowings.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {item.borrower?.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.equipment?.name} ({item.quantity} unit)
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {formatDate(item.borrow_date)} s/d{' '}
                          {formatDate(item.return_date)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {isAiModalOpen ? (
        <AIRecommenderModal onClose={() => setIsAiModalOpen(false)} />
      ) : null}
    </div>
  );
}
