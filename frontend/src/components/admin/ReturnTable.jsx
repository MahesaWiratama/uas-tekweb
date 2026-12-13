import { Paperclip } from 'lucide-react';
import { RETURN_CONDITION_LABELS } from '../../constants/apiEndpoints';
import { formatDate } from '../../utils/formatDate';

const CONDITION_BADGE_MAP = {
  baik: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rusak_ringan: 'border-amber-200 bg-amber-50 text-amber-700',
  rusak_berat: 'border-orange-200 bg-orange-50 text-orange-700',
  hilang: 'border-rose-200 bg-rose-50 text-rose-700',
};
const ATTACHMENT_BTN_CLASS = [
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5',
  'text-xs font-medium text-slate-700 transition hover:bg-slate-100',
].join(' ');

export function ReturnTable({ returns, onPreviewAttachment }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Peminjam</th>
            <th className="px-4 py-3">Alat</th>
            <th className="px-4 py-3 text-center">Dipinjam</th>
            <th className="px-4 py-3 text-center">Dikembalikan</th>
            <th className="px-4 py-3 text-center">Kurang / Hilang</th>
            <th className="px-4 py-3">Kondisi Barang</th>
            <th className="px-4 py-3">Lampiran</th>
            <th className="px-4 py-3">Catatan & Tgl Kembali</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {returns.map((item) => {
            const hasMissing = item.missing_quantity > 0;
            const conditionKey = item.return_condition || 'baik';
            const conditionClass =
              CONDITION_BADGE_MAP[conditionKey] || 'border-slate-200 bg-slate-100 text-slate-700';

            return (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{item.borrower?.name}</p>
                  <p className="text-xs text-slate-500">{item.borrower?.nim}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{item.equipment?.name}</p>
                  <p className="text-xs text-slate-500">{item.equipment?.unit_code}</p>
                </td>
                <td className="px-4 py-3 text-center font-semibold text-slate-800">
                  {item.borrowed_quantity} unit
                </td>
                <td className="px-4 py-3 text-center font-semibold text-indigo-700">
                  {item.returned_quantity ?? item.borrowed_quantity} unit
                </td>
                <td className="px-4 py-3 text-center">
                  {hasMissing ? (
                    <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                      Kurang {item.missing_quantity} unit
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Lengkap
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${conditionClass}`}
                  >
                    {RETURN_CONDITION_LABELS[conditionKey] || conditionKey}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {item.return_attachment_url || item.return_attachment_path ? (
                    <button
                      type="button"
                      onClick={() => onPreviewAttachment?.(item)}
                      className={ATTACHMENT_BTN_CLASS}
                    >
                      <Paperclip className="h-3.5 w-3.5 text-indigo-600" />
                      Lihat
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Tidak ada</span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p className="max-w-xs text-slate-700">
                    {item.return_notes || 'Tidak ada catatan khusus'}
                  </p>
                  <p className="mt-1 text-slate-400">
                    Kembali: {formatDate(item.returned_at || item.return_date)}
                  </p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
