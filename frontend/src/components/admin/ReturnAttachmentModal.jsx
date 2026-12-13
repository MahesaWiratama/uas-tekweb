import { useState } from 'react';
import { ExternalLink, FileWarning, X } from 'lucide-react';
import { RETURN_CONDITION_LABELS } from '../../constants/apiEndpoints';
import { isPdfFile, resolveFileUrl } from '../../utils/fileHelper';
import { formatDate } from '../../utils/formatDate';

const MODAL_BOX_CLASS = [
  'flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden',
  'rounded-2xl border border-slate-200 bg-white shadow-xl',
].join(' ');
const PREVIEW_IMG_CLASS = [
  'max-h-96 w-full rounded-xl border border-slate-200',
  'bg-slate-50 object-contain',
].join(' ');
const CLOSE_BTN_CLASS = [
  'rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium',
  'text-slate-700 hover:bg-slate-50',
].join(' ');

export function ReturnAttachmentModal({ returnItem, onClose }) {
  const [hasImageError, setHasImageError] = useState(false);

  if (!returnItem) {
    return null;
  }

  const fileUrl = resolveFileUrl(
    returnItem.return_attachment_url || returnItem.return_attachment_path,
  );
  const isPdf = isPdfFile(fileUrl || returnItem.return_attachment_path);
  const conditionLabel =
    RETURN_CONDITION_LABELS[returnItem.return_condition || 'baik'] ||
    returnItem.return_condition ||
    'Baik';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className={MODAL_BOX_CLASS}>
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Lampiran Kondisi Pengembalian</h2>
            <p className="text-xs text-slate-500">
              {returnItem.borrower?.name} ({returnItem.borrower?.nim})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup lampiran"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <span className="text-slate-500">Alat &amp; Jumlah:</span>
              <p className="mt-0.5 font-semibold text-slate-900">
                {returnItem.equipment?.name} (Kembali {returnItem.returned_quantity}/
                {returnItem.borrowed_quantity} unit)
              </p>
            </div>
            <div>
              <span className="text-slate-500">Kondisi &amp; Kekurangan:</span>
              <p className="mt-0.5 font-semibold text-slate-900">
                {conditionLabel}
                {returnItem.missing_quantity > 0
                  ? ` • Kurang ${returnItem.missing_quantity} unit`
                  : ' • Lengkap'}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Catatan Pengembalian:</span>
              <p className="mt-0.5 font-medium text-slate-800">{returnItem.return_notes || '-'}</p>
            </div>
            <div>
              <span className="text-slate-500">Tanggal Kembali:</span>
              <p className="mt-0.5 font-medium text-slate-800">
                {formatDate(returnItem.returned_at || returnItem.return_date)}
              </p>
            </div>
          </div>

          {!fileUrl ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <FileWarning className="mb-2 h-8 w-8 text-amber-500" />
              <p className="text-sm font-semibold text-slate-800">Tidak ada lampiran kondisi</p>
            </div>
          ) : isPdf ? (
            <div className="space-y-2">
              <iframe
                src={fileUrl}
                title="Preview Lampiran Kondisi PDF"
                className="h-96 w-full rounded-xl border border-slate-200"
              />
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka PDF di tab baru
              </a>
            </div>
          ) : hasImageError ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
              <FileWarning className="mb-2 h-8 w-8 text-rose-500" />
              <p className="text-sm font-semibold text-rose-800">Gagal memuat lampiran gambar</p>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Coba buka tautan langsung
              </a>
            </div>
          ) : (
            <div className="space-y-2">
              <img
                src={fileUrl}
                alt={`Lampiran kondisi ${returnItem.equipment?.name}`}
                onError={() => setHasImageError(true)}
                className={PREVIEW_IMG_CLASS}
              />
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka gambar di tab baru
              </a>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-4">
          <button type="button" onClick={onClose} className={CLOSE_BTN_CLASS}>
            Tutup Preview
          </button>
        </div>
      </div>
    </div>
  );
}
