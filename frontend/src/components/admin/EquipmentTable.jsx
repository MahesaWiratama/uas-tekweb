import { ImageOff, Pencil, Trash2 } from 'lucide-react';
import { resolveFileUrl } from '../../utils/fileHelper';

const CONDITION_DISPLAY = {
  baik: {
    label: 'Baik',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  maintenance: {
    label: 'Maintenance',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  rusak_ringan: {
    label: 'Rusak Ringan',
    classes: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  rusak_berat: {
    label: 'Rusak Berat',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

const BADGE_BASE_CLASS = 'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium';
const NO_IMAGE_CLASS = [
  'flex h-11 w-11 items-center justify-center rounded-lg border',
  'border-slate-200 bg-slate-100 text-slate-400',
].join(' ');
const EDIT_BTN_CLASS = [
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5',
  'text-xs font-medium text-slate-700 transition hover:bg-slate-100',
].join(' ');
const DELETE_BTN_CLASS = [
  'inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-2.5 py-1.5',
  'text-xs font-medium text-rose-600 transition hover:bg-rose-50',
].join(' ');

export function EquipmentTable({ equipments, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Foto</th>
            <th className="px-4 py-3">Kode Unit</th>
            <th className="px-4 py-3">Nama Alat</th>
            <th className="px-4 py-3">Kategori</th>
            <th className="px-4 py-3">Stok</th>
            <th className="px-4 py-3">Kondisi</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {equipments.map((equipment) => {
            const photoSrc = resolveFileUrl(equipment.photo_url);
            const conditionMeta = CONDITION_DISPLAY[equipment.condition] || {
              label: equipment.condition || '-',
              classes: 'bg-slate-100 text-slate-700 border-slate-200',
            };

            return (
              <tr key={equipment.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  {photoSrc ? (
                    <img
                      src={photoSrc}
                      alt={equipment.name}
                      className="h-11 w-11 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className={NO_IMAGE_CLASS}>
                      <ImageOff className="h-4 w-4" />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                  {equipment.unit_code}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">{equipment.name}</td>
                <td className="px-4 py-3 text-slate-600">{equipment.category?.name || '-'}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{equipment.stock} unit</td>
                <td className="px-4 py-3">
                  <span className={`${BADGE_BASE_CLASS} ${conditionMeta.classes}`}>
                    {conditionMeta.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(equipment)}
                      className={EDIT_BTN_CLASS}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(equipment)}
                      className={DELETE_BTN_CLASS}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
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
