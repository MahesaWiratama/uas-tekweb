import { useState } from 'react';
import { ExternalLink, FileWarning, X } from 'lucide-react';
import { isPdfFile, resolveFileUrl } from '../../utils/fileHelper';
import { formatDate } from '../../utils/formatDate';
import { StatusBadge } from './StatusBadge';

const MODAL_BOX_CLASS = [
  'flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden',
  'rounded-2xl border border-slate-200 bg-white shadow-xl',
].join(' ');
const EMPTY_FILE_BOX_CLASS = [
  'flex flex-col items-center justify-center rounded-xl border',
  'border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center',
].join(' ');
const ERROR_FILE_BOX_CLASS = [
  'flex flex-col items-center justify-center rounded-xl border',
  'border-rose-200 bg-rose-50 px-6 py-10 text-center',
].join(' ');
const CLOSE_BTN_CLASS = [
  'rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium',
  'text-slate-700 hover:bg-slate-50',
].join(' ');
const PREVIEW_IMG_CLASS = [
  'max-h-96 w-full rounded-xl border border-slate-200',
  'bg-slate-50 object-contain',
].join(' ');

export function PermitPreviewModal({ borrowing, onClose }) {
  const [hasImageError, setHasImageError] = useState(false);

  if (!borrowing) {
    return null;
  }

  const fileUrl = resolveFileUrl(borrowing.permit_file_path);
  const isPdf = isPdfFile(borrowing.permit_file_path);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className={MODAL_BOX_CLASS}>
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Preview Surat Izin / KTM</h2>
            <p className="text-xs text-slate-500">
              {borrowing.borrower?.name} ({borrowing.borrower?.nim})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-6">
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
            <div>
              <span className="text-slate-500">Alat &amp; Jumlah:</span>
              <p className="mt-0.5 font-semibold text-slate-900">
                {borrowing.equipment?.name} ({borrowing.quantity} unit)
              </p>
            </div>
            <div>
              <span className="text-slate-500">Periode Pinjam:</span>
              <p className="mt-0.5 font-semibold text-slate-900">
                {formatDate(borrowing.borrow_date)} s/d {formatDate(borrowing.return_date)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">Keperluan:</span>
              <p className="mt-0.5 font-medium text-slate-800">{borrowing.purpose || '-'}</p>
            </div>
            <div>
              <span className="text-slate-500">Status Saat Ini:</span>
              <div className="mt-1">
                <StatusBadge status={borrowing.status} />
              </div>
            </div>
          </div>

          {!fileUrl ? (
            <div className={EMPTY_FILE_BOX_CLASS}>
              <FileWarning className="mb-2 h-8 w-8 text-amber-500" />
              <p className="text-sm font-semibold text-slate-800">Berkas belum dilampirkan</p>
              <p className="mt-1 text-xs text-slate-500">
                Peminjam tidak menyertakan file surat izin atau KTM.
              </p>
            </div>
          ) : isPdf ? (
            <div className="space-y-2">
              <iframe
                src={fileUrl}
                title="Preview Surat Izin PDF"
                className="h-96 w-full rounded-xl border border-slate-200 bg-slate-100"
              />
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka PDF di tab baru
              </a>
            </div>
          ) : hasImageError ? (
            <div className={ERROR_FILE_BOX_CLASS}>
              <FileWarning className="mb-2 h-7 w-7 text-rose-500" />
              <p className="text-sm font-medium text-rose-800">Gambar tidak dapat dimuat</p>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka tautan berkas
              </a>
            </div>
          ) : (
            <div className="space-y-2">
              <img
                src={fileUrl}
                alt={`Berkas ${borrowing.borrower?.name}`}
                onError={() => setHasImageError(true)}
                className={PREVIEW_IMG_CLASS}
              />
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Buka gambar penuh
              </a>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-3">
          <button type="button" onClick={onClose} className={CLOSE_BTN_CLASS}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
