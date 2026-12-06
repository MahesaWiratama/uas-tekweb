import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, Filter, ArrowRight } from 'lucide-react';
import { dummyEquipments } from '../data/equipments';

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');

  const filteredItems = dummyEquipments.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'Semua' || item.category === category;
    return matchSearch && matchCat;
  });

  return (
    <>
      <Helmet>
        <title>Katalog Alat Lab Praktikum — Undiksha</title>
        <meta name="description" content="Peminjaman peralatan laboratorium praktikum mahasiswa Undiksha secara online cepat dan praktis." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner Hero Dark */}
        <div className="bg-slate-900 rounded-2xl p-8 sm:p-10 mb-8 text-white shadow-lg border border-slate-800">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Sistem Peminjaman Alat Laboratorium
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed">
            Cari dan ajukan peminjaman peralatan praktikum sesuai modul perkuliahanmu secara langsung melalui katalog di bawah ini.
          </p>
        </div>

        {/* Bar Filter & Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama peralatan lab..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-500" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Lab Jaringan Komputer">Lab Jaringan Komputer</option>
              <option value="Lab Embedded System">Lab Embedded System</option>
              <option value="Lab Electronics">Lab Electronics</option>
            </select>
          </div>
        </div>

        {/* Grid Katalog Alat */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
              <img src={item.image} alt={item.name} className="w-full h-48 object-cover" />
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full w-fit mb-2">
                  {item.category}
                </span>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{item.name}</h3>
                <p className="text-slate-600 text-sm line-clamp-2 mb-4 flex-1">{item.description}</p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">Stok: <strong className="text-slate-800">{item.stock} unit</strong></span>
                  <Link
                    to={`/equipment/${item.id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Detail <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}