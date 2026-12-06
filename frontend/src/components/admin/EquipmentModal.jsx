import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  resolveFileUrl,
  validateEquipmentForm,
  validateImageFile,
} from '../../utils/fileHelper';
import { EquipmentPhotoInput } from './EquipmentPhotoInput';

const CONDITION_OPTIONS = ['Baik', 'Perlu Kalibrasi', 'Rusak Ringan'];
const INPUT_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500';

const getInitialValues = (equipment, categories) => ({
  unit_code: equipment?.unit_code || '',
  name: equipment?.name || '',
  category_id:
    equipment?.category_id || (categories[0]?.id ? String(categories[0].id) : ''),
  stock: equipment?.stock ?? 1,
  condition: equipment?.condition || 'Baik',
});

export function EquipmentModal({
  equipment = null,
  categories = [],
  isSubmitting = false,
  onClose,
  onSubmit,
}) {
  const isEditMode = Boolean(equipment?.id);
  const [formValues, setFormValues] = useState(() =>
    getInitialValues(equipment, categories),
  );
  const [photoFile, setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(() =>
    resolveFileUrl(equipment?.photo_url),
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.isValid) {
      setFormError(validation.error);
      event.target.value = '';
      return;
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateEquipmentForm(formValues);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    await onSubmit({
      ...formValues,
      unit_code: formValues.unit_code.trim(),
      name: formValues.name.trim(),
      category_id: Number(formValues.category_id),
      stock: Number(formValues.stock),
      photo_file: photoFile,
      photo_preview: previewUrl,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditMode ? 'Ubah Data Peralatan' : 'Tambah Peralatan Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {formError ? (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {formError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kode Unit
              </label>
              <input
                type="text"
                value={formValues.unit_code}
                onChange={(e) => handleFieldChange('unit_code', e.target.value)}
                placeholder="Mis. ELK-003"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={formValues.category_id}
                onChange={(e) => handleFieldChange('category_id', e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Pilih kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nama Peralatan
            </label>
            <input
              type="text"
              value={formValues.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              placeholder="Mis. Power Supply DC 30V"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stok Tersedia
              </label>
              <input
                type="number"
                min="0"
                value={formValues.stock}
                onChange={(e) => handleFieldChange('stock', e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kondisi
              </label>
              <select
                value={formValues.condition}
                onChange={(e) => handleFieldChange('condition', e.target.value)}
                className={INPUT_CLASS}
              >
                {CONDITION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <EquipmentPhotoInput
            previewUrl={previewUrl}
            fileName={photoFile?.name}
            onPhotoChange={handlePhotoChange}
          />

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Menyimpan...' : isEditMode ? 'Simpan Perubahan' : 'Simpan Alat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
