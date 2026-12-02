import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react';
import { dummyEquipments } from '../data/equipments';

export default function EquipmentDetail() {
  const { id } = useParams();
  const item = dummyEquipments.find(e => e.id === id) || dummyEquipments[0];

  return (
    <>
      {/* Dynamic SEO Tag */}
      <Helmet>
        <title>{`${item.name} - Pinjam Alat Lab`}</title>
        <meta name="description" content={item.description} />
        <meta property="og:title" content={item.name} />
        <meta property="og:description" content={item.description} />
        <meta property="og:image" content={item.image} />
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <img src={item.image} alt={item.name} className="w-full h-72 object-cover rounded-xl" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit mb-3">
              {item.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">{item.name}</h1>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">{item.description}</p>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Spesifikasi:</span>
                <span className="font-medium text-slate-800">{item.specs}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kondisi Alat:</span>
                <span className="font-medium text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> {item.condition}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Stok Tersedia:</span>
                <span className="font-bold text-slate-900">{item.stock} Unit</span>
              </div>
            </div>

            <Link
              to="/borrow"
              className="mt-auto w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow transition"
            >
              Ajukan Peminjaman Alat Ini
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}