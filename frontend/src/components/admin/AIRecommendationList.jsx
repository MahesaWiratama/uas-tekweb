import { Check, Copy, PlusCircle } from 'lucide-react';

const HEADER_BOX_CLASS = [
  'flex flex-col gap-2 rounded-xl bg-indigo-50/70 p-4',
  'sm:flex-row sm:items-center sm:justify-between',
].join(' ');
const COPY_BTN_CLASS = [
  'inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200',
  'bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50',
].join(' ');
const USE_BTN_CLASS = [
  'inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5',
  'text-xs font-medium text-white transition hover:bg-slate-800',
].join(' ');

export function AIRecommendationList({ result, isCopied, onCopyAll, onUseRecommendation }) {
  return (
    <div className="space-y-4">
      <div className={HEADER_BOX_CLASS}>
        <div>
          <p className="text-sm font-semibold text-slate-900">{result.module_title}</p>
          <p className="mt-0.5 text-xs text-slate-600">{result.notes}</p>
        </div>
        <button type="button" onClick={onCopyAll} className={COPY_BTN_CLASS}>
          {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {isCopied ? 'Tersalin' : 'Salin Daftar'}
        </button>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
        {result.items.map((item) => (
          <div
            key={`${item.unit_code}-${item.equipment_name}`}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{item.equipment_name}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                  {item.unit_code}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{item.reason}</p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {item.recommended_qty} unit
              </span>
              {typeof onUseRecommendation === 'function' ? (
                <button
                  type="button"
                  onClick={() => onUseRecommendation(item)}
                  className={USE_BTN_CLASS}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  Pakai
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
