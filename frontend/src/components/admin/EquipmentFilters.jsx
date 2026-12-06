import { Search } from 'lucide-react';

const SEARCH_INPUT_CLASS = [
  'w-full rounded-xl border border-slate-300 py-2 pr-3.5 pl-10',
  'text-sm outline-none focus:border-indigo-500',
].join(' ');
const SELECT_CLASS = [
  'rounded-xl border border-slate-300 bg-white px-3.5 py-2',
  'text-sm outline-none focus:border-indigo-500 sm:w-64',
].join(' ');

export function EquipmentFilters({
  searchQuery,
  selectedCategoryId,
  categories,
  onSearchChange,
  onCategoryChange,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Cari nama alat atau kode unit..."
          className={SEARCH_INPUT_CLASS}
        />
      </div>

      <select
        value={selectedCategoryId}
        onChange={(event) => onCategoryChange(event.target.value)}
        className={SELECT_CLASS}
      >
        <option value="all">Semua Kategori</option>
        {categories.map((category) => (
          <option key={category.id} value={String(category.id)}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}
