import { useCallback } from 'react';
import { ArrowLeft, CheckCircle2, ImageOff } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../components/common/ErrorState';
import { Skeleton } from '../components/common/Skeleton';
import { useFetch } from '../hooks/useFetch';
import { equipmentService } from '../services/equipmentService';
import { resolveFileUrl } from '../utils/fileHelper';

const CONDITION_LABELS = {
  baik: 'Baik',
  maintenance: 'Maintenance / Kalibrasi',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
};

export default function EquipmentDetail() {
  const { id } = useParams();
  const loadEquipment = useCallback(() => equipmentService.getById(id), [id]);
  const { data: item, isLoading, error, refetch } = useFetch(loadEquipment);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-5 w-40" />
        <div className="bg-white border border-slate-200 rounded-2xl p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-72 w-full" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <ErrorState message={error || 'Alat tidak ditemukan.'} onRetry={refetch} />
      </div>
    );
  }

  const photoSrc = resolveFileUrl(item.photo_url);
  const conditionText = CONDITION_LABELS[item.condition] || item.condition || 'Baik';

  return (
    <>
      <Helmet>
        <title>{`${item.name} - Pinjam Alat Lab`}</title>
        <meta name="description" content={item.description || item.name} />
        <meta property="og:title" content={item.name} />
        <meta property="og:description" content={item.description || item.name} />
        {photoSrc ? <meta property="og:image" content={photoSrc} /> : null}
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            {photoSrc ? (
              <img src={photoSrc} alt={item.name} className="w-full h-72 object-cover rounded-xl" />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <ImageOff className="h-10 w-10 mb-2" />
                <span className="text-xs font-mono">{item.unit_code}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit mb-3">
              {item.category?.name || '-'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">{item.name}</h1>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              {item.description || 'Peralatan praktikum laboratorium Undiksha.'}
            </p>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Kode Unit:</span>
                <span className="font-mono font-medium text-slate-800">{item.unit_code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kondisi Alat:</span>
                <span className="font-medium text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> {conditionText}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Stok Tersedia:</span>
                <span className="font-bold text-slate-900">{item.stock} Unit</span>
              </div>
            </div>

            <Link
              to={`/borrow?equipment_id=${item.id}`}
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
