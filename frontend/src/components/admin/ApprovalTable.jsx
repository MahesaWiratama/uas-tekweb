import { Check, Eye, RotateCcw, X } from 'lucide-react';
import { BORROWING_STATUSES, RETURN_CONDITION_LABELS } from '../../constants/apiEndpoints';
import { resolveFileUrl } from '../../utils/fileHelper';
import { formatDate } from '../../utils/formatDate';
import { StatusBadge } from './StatusBadge';

const PREVIEW_BTN_CLASS = [
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5',
  'text-xs font-medium text-slate-700 transition hover:bg-slate-100',
].join(' ');
const APPROVE_BTN_CLASS = [
  'inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5',
  'text-xs font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50',
].join(' ');
const REJECT_BTN_CLASS = [
  'inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5',
  'text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50',
].join(' ');
const RETURN_BTN_CLASS = [
  'inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5',
  'text-xs font-medium text-sky-700 transition hover:bg-sky-100 disabled:opacity-50',
].join(' ');

export function ApprovalTable({
  borrowings,
  isSubmitting = false,
  onPreviewPermit,
  onApprove,
  onReject,
  onMarkReturned,
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Peminjam</th>
            <th className="px-4 py-3">Alat</th>
            <th className="px-4 py-3">Jadwal Pinjam</th>
            <th className="px-4 py-3">Berkas</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {borrowings.map((borrowing) => {
            const isPending = borrowing.status === BORROWING_STATUSES.PENDING;
            const isApproved = borrowing.status === BORROWING_STATUSES.APPROVED;

            return (
              <tr key={borrowing.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{borrowing.borrower?.name}</p>
                  <p className="text-xs text-slate-500">{borrowing.borrower?.nim}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{borrowing.equipment?.name}</p>
                  <p className="text-xs text-slate-500">
                    {borrowing.equipment?.unit_code} • {borrowing.quantity} unit
                  </p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <p>{formatDate(borrowing.borrow_date)}</p>
                  <p className="text-slate-400">s/d {formatDate(borrowing.return_date)}</p>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => onPreviewPermit(borrowing)}
                    className={PREVIEW_BTN_CLASS}
                  >
                    <Eye className="h-3.5 w-3.5 text-indigo-600" />
                    Lihat Berkas
                  </button>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={borrowing.status} />
                  {borrowing.rejection_reason ? (
                    <p className="mt-1 max-w-xs text-xs text-rose-600">
                      Alasan: {borrowing.rejection_reason}
                    </p>
                  ) : null}
                  {borrowing.status === BORROWING_STATUSES.RETURNED ? (
                    <div className="mt-1 max-w-xs space-y-0.5 text-xs text-slate-600">
                      <p>
                        Kembali: {borrowing.returned_quantity ?? borrowing.quantity}/
                        {borrowing.quantity} unit
                        {borrowing.missing_quantity > 0
                          ? ` • Kurang ${borrowing.missing_quantity}`
                          : ' • Lengkap'}
                        {borrowing.return_condition
                          ? ` (${RETURN_CONDITION_LABELS[borrowing.return_condition] || borrowing.return_condition})`
                          : ''}
                      </p>
                      {borrowing.return_attachment_url || borrowing.return_attachment_path ? (
                        <a
                          href={resolveFileUrl(
                            borrowing.return_attachment_url || borrowing.return_attachment_path,
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block font-medium text-indigo-600 hover:underline"
                        >
                          Lihat lampiran kondisi
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {isPending ? (
                      <>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => onApprove(borrowing)}
                          className={APPROVE_BTN_CLASS}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Setujui
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => onReject(borrowing)}
                          className={REJECT_BTN_CLASS}
                        >
                          <X className="h-3.5 w-3.5" />
                          Tolak
                        </button>
                      </>
                    ) : isApproved && typeof onMarkReturned === 'function' ? (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onMarkReturned(borrowing)}
                        className={RETURN_BTN_CLASS}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Tandai Kembali
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Selesai</span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
