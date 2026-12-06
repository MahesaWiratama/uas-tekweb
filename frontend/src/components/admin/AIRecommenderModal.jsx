import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { aiService } from '../../services/aiService';
import { useToastStore } from '../../store/useToastStore';
import { getErrorMessage } from '../../utils/apiHelper';
import { ErrorState } from '../common/ErrorState';
import { Skeleton } from '../common/Skeleton';
import { AIRecommendationList } from './AIRecommendationList';

const SAMPLE_MODULES = ['Praktikum Rangkaian Elektronika', 'Praktikum Jaringan Sensor & IoT'];
const MODAL_PANEL_CLASS = [
  'max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl',
  'border border-slate-200 bg-white p-6 shadow-xl',
].join(' ');
const SUBMIT_BTN_CLASS = [
  'inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5',
  'text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50',
].join(' ');
const CHIP_BTN_CLASS = [
  'rounded-full border border-slate-200 bg-slate-50 px-3 py-1',
  'text-slate-600 transition hover:bg-slate-100',
].join(' ');
const INPUT_CLASS = [
  'flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm',
  'outline-none focus:border-indigo-500',
].join(' ');
const ICON_BOX_CLASS = [
  'flex h-9 w-9 items-center justify-center rounded-xl',
  'bg-indigo-50 text-indigo-600',
].join(' ');

export function AIRecommenderModal({ onClose, onUseRecommendation }) {
  const showToast = useToastStore((state) => state.showToast);
  const [moduleTitle, setModuleTitle] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isCopied, setIsCopied] = useState(false);

  const requestRecommendation = async (titleToUse) => {
    const trimmed = titleToUse.trim();
    if (!trimmed) {
      setError('Judul modul praktikum wajib diisi.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await aiService.recommendEquipments(trimmed);
      setResult(data);
    } catch (err) {
      const isTimeout = err?.code === 'ECONNABORTED';
      setError(
        isTimeout
          ? 'Permintaan AI timeout. Periksa koneksi lalu coba lagi.'
          : getErrorMessage(err, 'Gagal mendapatkan rekomendasi AI.'),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await requestRecommendation(moduleTitle);
  };

  const handleCopyAll = async () => {
    if (!result?.items?.length) {
      return;
    }
    const text = [
      `Rekomendasi Alat — ${result.module_title}`,
      ...result.items.map(
        (item, idx) =>
          `${idx + 1}. ${item.equipment_name} (${item.unit_code}) - ${item.recommended_qty} unit`,
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      showToast({
        type: 'success',
        title: 'Disalin ke clipboard',
        message: 'Daftar rekomendasi alat berhasil disalin.',
      });
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      showToast({
        type: 'error',
        title: 'Gagal menyalin',
        message: 'Browser tidak mengizinkan akses clipboard.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className={MODAL_PANEL_CLASS}>
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={ICON_BOX_CLASS}>
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Rekomendasi AI Praktikum</h2>
              <p className="text-xs text-slate-500">
                Masukkan judul modul untuk mendapatkan estimasi alat &amp; jumlah unit.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup modal AI"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={moduleTitle}
              onChange={(event) => setModuleTitle(event.target.value)}
              placeholder="Contoh: Praktikum Rangkaian Elektronika Modul 3"
              className={INPUT_CLASS}
            />
            <button type="submit" disabled={isLoading} className={SUBMIT_BTN_CLASS}>
              <Sparkles className="h-4 w-4" />
              {isLoading ? 'Menganalisis...' : 'Dapatkan Rekomendasi'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Contoh cepat:</span>
            {SAMPLE_MODULES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setModuleTitle(sample);
                  requestRecommendation(sample);
                }}
                className={CHIP_BTN_CLASS}
              >
                {sample}
              </button>
            ))}
          </div>
        </form>

        <div className="mt-5">
          {isLoading ? (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : error ? (
            <ErrorState
              title="Rekomendasi AI gagal dimuat"
              message={error}
              onRetry={() => requestRecommendation(moduleTitle)}
            />
          ) : result ? (
            <AIRecommendationList
              result={result}
              isCopied={isCopied}
              onCopyAll={handleCopyAll}
              onUseRecommendation={onUseRecommendation}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
