import { useCallback } from 'react';
import { Package } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { SkeletonTable } from '../../components/common/Skeleton';
import { useFetch } from '../../hooks/useFetch';
import { useEquipmentStore } from '../../store/useEquipmentStore';

export function ManageEquipments() {
  const equipments = useEquipmentStore((state) => state.equipments);
  const fetchEquipments = useEquipmentStore((state) => state.fetchEquipments);

  const loadEquipments = useCallback(async () => {
    await fetchEquipments();
  }, [fetchEquipments]);

  const { isLoading, error, refetch } = useFetch(loadEquipments);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Data Peralatan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kerangka Tahap 1 — daftar inventaris alat laboratorium dari data dummy.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600">
          <Package className="h-4 w-4 text-indigo-600" />
          CRUD &amp; Modal AI hadir di Tahap 2
        </span>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <SkeletonTable rows={4} columns={5} />
      ) : equipments.length === 0 ? (
        <EmptyState
          title="Belum ada peralatan"
          description="Tambahkan peralatan laboratorium agar tersedia untuk peminjaman."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Kode Unit</th>
                <th className="px-4 py-3">Nama Alat</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3">Kondisi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {equipments.map((equipment) => (
                <tr key={equipment.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {equipment.unit_code}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {equipment.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {equipment.category?.name || '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{equipment.stock}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {equipment.condition}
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
