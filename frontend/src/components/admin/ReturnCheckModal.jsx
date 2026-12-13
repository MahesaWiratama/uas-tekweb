import { useEffect, useState } from 'react';
import { ClipboardCheck, FileText, Paperclip, Trash2, X } from 'lucide-react';
import { RETURN_CONDITION_LABELS, RETURN_CONDITIONS } from '../../constants/apiEndpoints';
import { validateReturnAttachmentFile } from '../../utils/fileHelper';

const CANCEL_BTN_CLASS = [
  'rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium',
  'text-slate-700 hover:bg-slate-50 disabled:opacity-50',
].join(' ');
const SUBMIT_BTN_CLASS = [
  'rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white',
  'hover:bg-indigo-700 disabled:opacity-50',
].join(' ');
const INPUT_CLASS = [
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none',
  'focus:border-indigo-500',
].join(' ');

export function ReturnCheckModal({ borrowing, isSubmitting = false, onConfirm, onCancel }) {
  const borrowedQty = Number(borrowing?.quantity || 1);
  const [returnedQty, setReturnedQty] = useState(String(borrowedQty));
  const [returnCondition, setReturnCondition] = useState(RETURN_CONDITIONS.BAIK);
  const [returnNotes, setReturnNotes] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (attachmentPreviewUrl) {
        URL.revokeObjectURL(attachmentPreviewUrl);
      }
    };
  }, [attachmentPreviewUrl]);

  if (!borrowing) {
    return null;
  }

  const parsedReturned = Number(returnedQty);
  const isValidNumber =
    returnedQty !== '' && Number.isInteger(parsedReturned) && parsedReturned >= 0;
  const missingQty = isValidNumber ? Math.max(0, borrowedQty - parsedReturned) : 0;

  const handleReturnedQtyChange = (value) => {
    setReturnedQty(value);
    setError('');
    const nextQty = Number(value);
    if (value !== '' && Number.isInteger(nextQty) && nextQty < borrowedQty) {
      setReturnCondition((prev) =>
        prev === RETURN_CONDITIONS.BAIK ? RETURN_CONDITIONS.HILANG : prev,
      );
    } else if (nextQty === borrowedQty && returnCondition === RETURN_CONDITIONS.HILANG) {
      setReturnCondition(RETURN_CONDITIONS.BAIK);
    }
  };

  const handleAttachmentChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateReturnAttachmentFile(file);
    if (!validation.isValid) {
      setError(validation.error);
      event.target.value = '';
      return;
    }

    if (attachmentPreviewUrl) {
      URL.revokeObjectURL(attachmentPreviewUrl);
    }
    const nextPreview = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';
    setAttachmentFile(file);
    setAttachmentPreviewUrl(nextPreview);
    setError('');
  };

  const handleClearAttachment = () => {
    if (attachmentPreviewUrl) {
      URL.revokeObjectURL(attachmentPreviewUrl);
    }
    setAttachmentFile(null);
    setAttachmentPreviewUrl('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValidNumber) {
      setError('Jumlah barang dikembalikan harus berupa angka bulat minimal 0.');
      return;
    }
    if (parsedReturned > borrowedQty) {
      setError(`Jumlah dikembalikan tidak boleh melebihi jumlah dipinjam (${borrowedQty} unit).`);
      return;
    }
    const trimmedNotes = returnNotes.trim();
    if ((missingQty > 0 || returnCondition !== RETURN_CONDITIONS.BAIK) && !trimmedNotes) {
      setError('Isi catatan pengembalian untuk menjelaskan barang yang kurang atau kondisi rusak.');
      return;
    }

    await onConfirm({
      returned_quantity: parsedReturned,
      return_condition: returnCondition,
      return_notes: trimmedNotes,
      return_attachment: attachmentFile,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Verifikasi Pengembalian Barang</h3>
              <p className="mt-1 text-xs text-slate-600">
                {borrowing.borrower?.name} — {borrowing.equipment?.name}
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

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
          <div>
            <p className="text-xs text-slate-500">Dipinjam</p>
            <p className="text-sm font-bold text-slate-900">{borrowedQty} unit</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Dikembalikan</p>
            <p className="text-sm font-bold text-indigo-700">
              {isValidNumber ? `${parsedReturned} unit` : '-'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Kurang / Hilang</p>
            <p
              className={`text-sm font-bold ${
                missingQty > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {missingQty > 0 ? `${missingQty} unit` : '0 (Lengkap)'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="returned-quantity"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Jumlah Dikembalikan <span className="text-rose-600">*</span>
              </label>
              <input
                id="returned-quantity"
                type="number"
                min={0}
                max={borrowedQty}
                value={returnedQty}
                onChange={(event) => handleReturnedQtyChange(event.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="return-condition"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Kondisi Barang Saat Kembali
              </label>
              <select
                id="return-condition"
                value={returnCondition}
                onChange={(event) => {
                  setReturnCondition(event.target.value);
                  setError('');
                }}
                className={INPUT_CLASS}
              >
                {Object.entries(RETURN_CONDITION_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="return-notes"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Catatan Kondisi / Kehilangan{' '}
              {missingQty > 0 || returnCondition !== RETURN_CONDITIONS.BAIK ? (
                <span className="text-rose-600">*</span>
              ) : (
                <span className="font-normal text-slate-400">(opsional)</span>
              )}
            </label>
            <textarea
              id="return-notes"
              rows={3}
              value={returnNotes}
              onChange={(event) => {
                setReturnNotes(event.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: 2 unit kabel probe hilang saat praktikum, 1 unit casing retak ringan."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="return-attachment"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Lampiran Kondisi Barang{' '}
              <span className="font-normal text-slate-400">(Foto / PDF, maks 4 MB)</span>
            </label>

            {!attachmentFile ? (
              <label
                htmlFor="return-attachment"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50/40 hover:text-indigo-700"
              >
                <Paperclip className="h-4 w-4" />
                <span>Pilih foto kerusakan / berita acara kehilangan (opsional)</span>
                <input
                  id="return-attachment"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.pdf"
                  onChange={handleAttachmentChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2 text-xs text-slate-700">
                    <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span className="truncate font-medium">{attachmentFile.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearAttachment}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>

                {attachmentPreviewUrl ? (
                  <img
                    src={attachmentPreviewUrl}
                    alt="Preview lampiran kondisi barang"
                    className="max-h-40 w-full rounded-lg border border-slate-200 bg-white object-contain"
                  />
                ) : null}
              </div>
            )}
          </div>

          {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className={CANCEL_BTN_CLASS}
            >
              Batal
            </button>
            <button type="submit" disabled={isSubmitting} className={SUBMIT_BTN_CLASS}>
              {isSubmitting ? 'Menyimpan...' : 'Simpan Pengembalian'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
