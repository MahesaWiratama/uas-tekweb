import { ImagePlus } from 'lucide-react';

const PLACEHOLDER_CLASS = [
  'flex h-20 w-20 shrink-0 items-center justify-center rounded-xl',
  'border border-dashed border-slate-300 bg-slate-50 text-slate-400',
].join(' ');
const UPLOAD_LABEL_CLASS = [
  'flex flex-1 cursor-pointer flex-col rounded-xl border border-dashed border-slate-300',
  'px-4 py-3 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40',
].join(' ');
const URL_INPUT_CLASS = [
  'w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none',
  'focus:border-indigo-500',
].join(' ');

export function EquipmentPhotoInput({
  previewUrl,
  fileName,
  photoUrlInput = '',
  onPhotoChange,
  onPhotoUrlChange,
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1.5 block text-xs font-semibold text-slate-700">
          Foto Alat (JPG/PNG/WEBP, maks. 2 MB)
        </label>
        <div className="flex items-center gap-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview foto alat"
              className="h-20 w-20 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className={PLACEHOLDER_CLASS}>
              <ImagePlus className="h-6 w-6" />
            </div>
          )}

          <label className={UPLOAD_LABEL_CLASS}>
            <span className="text-xs font-semibold text-indigo-600">
              {previewUrl ? 'Ganti Foto Alat' : 'Pilih Foto Alat'}
            </span>
            <span className="mt-0.5 text-xs text-slate-500">
              {fileName || 'Klik untuk unggah gambar'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onPhotoChange}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="equipment-photo-url"
          className="mb-1 block text-xs font-medium text-slate-600"
        >
          Atau tempel URL gambar dari Google / Web (opsional)
        </label>
        <input
          id="equipment-photo-url"
          type="url"
          value={photoUrlInput}
          onChange={(event) => onPhotoUrlChange?.(event.target.value)}
          placeholder="https://commons.wikimedia.org/... atau link gambar lainnya"
          className={URL_INPUT_CLASS}
        />
      </div>
    </div>
  );
}
