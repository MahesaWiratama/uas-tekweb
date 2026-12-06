import { Inbox } from 'lucide-react';

const EMPTY_BOX_CLASS = [
  'flex flex-col items-center justify-center rounded-xl border border-dashed',
  'border-slate-300 bg-white px-6 py-12 text-center',
].join(' ');

export function EmptyState({
  title = 'Belum ada data',
  description = 'Data yang Anda cari belum tersedia saat ini.',
  action = null,
}) {
  return (
    <div className={EMPTY_BOX_CLASS}>
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
