import { AlertTriangle, RotateCcw } from 'lucide-react';

const ERROR_BOX_CLASS = [
  'flex flex-col items-center justify-center rounded-xl border',
  'border-rose-200 bg-rose-50/60 px-6 py-10 text-center',
].join(' ');
const RETRY_BTN_CLASS = [
  'mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2',
  'text-sm font-medium text-white transition hover:bg-rose-700',
].join(' ');

export function ErrorState({
  title = 'Terjadi kesalahan',
  message = 'Gagal memuat data dari server. Silakan coba lagi.',
  onRetry = null,
}) {
  return (
    <div className={ERROR_BOX_CLASS}>
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>
      {typeof onRetry === 'function' ? (
        <button type="button" onClick={onRetry} className={RETRY_BTN_CLASS}>
          <RotateCcw className="h-4 w-4" />
          Coba lagi
        </button>
      ) : null}
    </div>
  );
}
