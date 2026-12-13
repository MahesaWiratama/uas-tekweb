import { useCallback, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, PackageCheck, Search } from 'lucide-react';
import { ReturnAttachmentModal } from '../../components/admin/ReturnAttachmentModal';
import { ReturnTable } from '../../components/admin/ReturnTable';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { SkeletonTable } from '../../components/common/Skeleton';
import { RETURN_CONDITION_LABELS } from '../../constants/apiEndpoints';
import { useFetch } from '../../hooks/useFetch';
import { borrowingService } from '../../services/borrowingService';

const STATUS_TABS = [
  { value: 'all', label: 'Semua Pengembalian' },
  { value: 'kurang', label: 'Barang Kurang / Hilang' },
  { value: 'lengkap', label: 'Lengkap' },
];

export function Returns() {
  const [returnList, setReturnList] = useState([]);
  const [summary, setSummary] = useState({
    total_returned_transactions: 0,
    shortage_transactions: 0,
    total_missing_units: 0,
  });
  const [returnFilter, setReturnFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewingReturn, setPreviewingReturn] = useState(null);

  const loadReturns = useCallback(async () => {
    const result = await borrowingService.getReturns();
    setReturnList(result.items);
    setSummary(result.summary);
    return result;
  }, []);

  const { isLoading, error, refetch } = useFetch(loadReturns);

  const filteredReturns = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return returnList.filter((item) => {
      const matchesTab =
        returnFilter === 'all' ||
        (returnFilter === 'kurang' && item.missing_quantity > 0) ||
        (returnFilter === 'lengkap' && item.missing_quantity === 0);

      const conditionKey = item.return_condition || 'baik';
      const matchesCondition = conditionFilter === 'all' || conditionKey === conditionFilter;

      const matchesKeyword =
        !keyword ||
        item.borrower?.name?.toLowerCase().includes(keyword) ||
        item.borrower?.nim?.toLowerCase().includes(keyword) ||
        item.equipment?.name?.toLowerCase().includes(keyword) ||
        item.equipment?.unit_code?.toLowerCase().includes(keyword);

      return matchesTab && matchesCondition && matchesKeyword;
    });
  }, [returnList, returnFilter, conditionFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="List Barang Pengembalian"
        description="Cocokkan jumlah dipinjam dengan dikembalikan, kondisi barang, serta unit yang kurang atau hilang."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Pengembalian</p>
            <p className="text-xl font-bold text-slate-900">
              {summary.total_returned_transactions}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Transaksi Barang Kurang</p>
            <p className="text-xl font-bold text-amber-700">{summary.shortage_transactions}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Unit Hilang / Kurang</p>
            <p className="text-xl font-bold text-rose-700">{summary.total_missing_units} unit</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const isActive = returnFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setReturnFilter(tab.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari peminjam atau alat..."
              className="w-56 rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={conditionFilter}
            onChange={(event) => setConditionFilter(event.target.value)}
            aria-label="Filter kondisi barang"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="all">Semua Kondisi</option>
            {Object.entries(RETURN_CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <SkeletonTable rows={5} columns={8} />
      ) : filteredReturns.length === 0 ? (
        <EmptyState
          title="Belum ada data pengembalian pada filter ini"
          description="Data pengembalian barang akan muncul setelah peminjaman ditandai kembali."
        />
      ) : (
        <ReturnTable returns={filteredReturns} onPreviewAttachment={setPreviewingReturn} />
      )}

      {previewingReturn ? (
        <ReturnAttachmentModal
          key={previewingReturn.id}
          returnItem={previewingReturn}
          onClose={() => setPreviewingReturn(null)}
        />
      ) : null}
    </div>
  );
}
