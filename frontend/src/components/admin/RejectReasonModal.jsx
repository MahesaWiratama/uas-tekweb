import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

export function RejectReasonModal({
  borrowing,
  isSubmitting = false,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!borrowing) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Alasan penolakan wajib diisi.');
      return;
    }
    await onConfirm(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Tolak Pengajuan Peminjaman
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                {borrowing.borrower?.name} — {borrowing.equipment?.name} (
                {borrowing.quantity} unit)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="reject-reason"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Alasan Penolakan <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (error) {
                  setError('');
                }
              }}
              placeholder="Contoh: Surat izin dosen pengampu belum dilampirkan atau stok sedang digunakan kelas lain."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
            />
            {error ? (
              <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
            ) : null}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : 'Konfirmasi Tolak'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
