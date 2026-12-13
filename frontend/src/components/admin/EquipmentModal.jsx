import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { resolveFileUrl, validateEquipmentForm, validateImageFile } from '../../utils/fileHelper';
import { EquipmentFormFields } from './EquipmentFormFields';
import { EquipmentPhotoInput } from './EquipmentPhotoInput';

const MODAL_BOX_CLASS = [
  'max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl',
  'border border-slate-200 bg-white p-6 shadow-xl',
].join(' ');
const CANCEL_BTN_CLASS = [
  'rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium',
  'text-slate-700 hover:bg-slate-50 disabled:opacity-50',
].join(' ');
const SUBMIT_BTN_CLASS = [
  'rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white',
  'hover:bg-indigo-700 disabled:opacity-50',
].join(' ');

const getInitialValues = (equipment, categories) => ({
  unit_code: equipment?.unit_code || '',
  name: equipment?.name || '',
  category_id: equipment?.category_id || (categories[0]?.id ? String(categories[0].id) : ''),
  stock: equipment?.stock ?? 1,
  condition: equipment?.condition || 'baik',
});

export function EquipmentModal({
  equipment = null,
  categories = [],
  isSubmitting = false,
  onClose,
  onSubmit,
}) {
  const isEditMode = Boolean(equipment?.id);
  const [formValues, setFormValues] = useState(() => getInitialValues(equipment, categories));
  const [photoFile, setPhotoFile] = useState(null);
  const [photoUrlInput, setPhotoUrlInput] = useState(() =>
    equipment?.photo_path && String(equipment.photo_path).startsWith('http')
      ? equipment.photo_path
      : '',
  );
  const [previewUrl, setPreviewUrl] = useState(() => resolveFileUrl(equipment?.photo_url));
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
    setPhotoUrlInput('');
    setPreviewUrl(URL.createObjectURL(file));
    setFormError('');
  };

  const handlePhotoUrlChange = (value) => {
    setPhotoUrlInput(value);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPhotoFile(null);
    const trimmed = value.trim();
    setPreviewUrl(trimmed ? resolveFileUrl(trimmed) : resolveFileUrl(equipment?.photo_url));
    if (formError) setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateEquipmentForm(formValues);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    const trimmedUrl = photoUrlInput.trim();
    const existingLocalPath =
      equipment?.photo_path && !String(equipment.photo_path).startsWith('http')
        ? equipment.photo_path
        : null;

    await onSubmit({
      ...formValues,
      unit_code: formValues.unit_code.trim(),
      name: formValues.name.trim(),
      category_id: Number(formValues.category_id),
      stock: Number(formValues.stock),
      photo_file: photoFile,
      photo_path: trimmedUrl || existingLocalPath || null,
      photo_preview: previewUrl,
    });
  };

  const submitLabel = isSubmitting
    ? 'Menyimpan...'
    : isEditMode
      ? 'Simpan Perubahan'
      : 'Simpan Alat';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className={MODAL_BOX_CLASS}>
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
          <EquipmentFormFields
            formValues={formValues}
            categories={categories}
            onFieldChange={handleFieldChange}
          />
          <EquipmentPhotoInput
            previewUrl={previewUrl}
            fileName={photoFile?.name}
            photoUrlInput={photoUrlInput}
            onPhotoChange={handlePhotoChange}
            onPhotoUrlChange={handlePhotoUrlChange}
          />
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className={CANCEL_BTN_CLASS}
            >
              Batal
            </button>
            <button type="submit" disabled={isSubmitting} className={SUBMIT_BTN_CLASS}>
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
