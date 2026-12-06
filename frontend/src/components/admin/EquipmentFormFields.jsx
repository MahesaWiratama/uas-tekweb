const CONDITION_OPTIONS = [
  { value: 'baik', label: 'Baik' },
  { value: 'maintenance', label: 'Maintenance / Kalibrasi' },
  { value: 'rusak_ringan', label: 'Rusak Ringan' },
  { value: 'rusak_berat', label: 'Rusak Berat' },
];
const INPUT_CLASS = [
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm',
  'outline-none focus:border-indigo-500',
].join(' ');
const LABEL_CLASS = 'mb-1 block text-xs font-semibold text-slate-700';

export function EquipmentFormFields({ formValues, categories, onFieldChange }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Kode Unit</label>
          <input
            type="text"
            value={formValues.unit_code}
            onChange={(e) => onFieldChange('unit_code', e.target.value)}
            placeholder="Mis. ELK-003"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Kategori</label>
          <select
            value={formValues.category_id}
            onChange={(e) => onFieldChange('category_id', e.target.value)}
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
        <label className={LABEL_CLASS}>Nama Peralatan</label>
        <input
          type="text"
          value={formValues.name}
          onChange={(e) => onFieldChange('name', e.target.value)}
          placeholder="Mis. Power Supply DC 30V"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Stok Tersedia</label>
          <input
            type="number"
            min="0"
            value={formValues.stock}
            onChange={(e) => onFieldChange('stock', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Kondisi</label>
          <select
            value={formValues.condition}
            onChange={(e) => onFieldChange('condition', e.target.value)}
            className={INPUT_CLASS}
          >
            {CONDITION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
}
