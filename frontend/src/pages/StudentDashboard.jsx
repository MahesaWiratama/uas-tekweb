import { useCallback } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/admin/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { SkeletonTable } from '../components/common/Skeleton';
import { useFetch } from '../hooks/useFetch';
import { borrowingService } from '../services/borrowingService';
import { useAuthStore } from '../store/useAuthStore';
import { formatDate } from '../utils/formatDate';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const loadMyBorrowings = useCallback(() => borrowingService.getMyBorrowings(), []);
  const {
    data: myBorrowings,
    isLoading,
    error,
    refetch,
  } = useFetch(loadMyBorrowings, {
    initialData: [],
  });

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <Helmet>
        <title>Dashboard Mahasiswa — LabLend Undiksha</title>
      </Helmet>

      <div className="min-h-screen bg-slate-100/70 flex flex-col justify-between font-sans">
        <div>
          <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
              <Link
                to="/"
                className="flex items-center gap-3 font-extrabold text-lg text-slate-900 group"
              >
                <img
                  src="/logo-undiksha.png"
                  alt="Logo Undiksha"
                  className="w-9 h-9 object-contain mix-blend-multiply drop-shadow-sm transition group-hover:scale-105"
                  onError={(e) => {
                    e.target.src =
                      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Logo_Undiksha.png/600px-Logo_Undiksha.png';
                  }}
                />
                <span>
                  LabLend<span className="text-blue-900">Undiksha</span>
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="relative z-50 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-900 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Utama
              </Link>
            </div>

            <div className="bg-blue-900 text-white p-8 sm:p-10 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-700/30 rounded-full blur-2xl" />
              <div className="relative z-10 max-w-2xl">
                <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block mb-2">
                  Dashboard Mahasiswa
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
                  Halo, {user?.name || 'Mahasiswa LabLend'}!
                </h1>
                <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
                  Kelola pengajuan peminjaman peralatan praktikum dan pantau status persetujuan dari
                  Laboran secara real-time.
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">Profil Mahasiswa</h2>
              <p className="text-xs text-slate-500 mb-6">
                Informasi akun yang sedang aktif di LabLend Undiksha.
              </p>

              <div className="border-t border-slate-100 pt-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
                <div>
                  <span className="block text-slate-400 font-semibold text-xs mb-1">
                    Nama Lengkap
                  </span>
                  <p className="font-bold text-slate-800">{user?.name || '-'}</p>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-xs mb-1">NIM / NIP</span>
                  <p className="font-bold text-slate-800">{user?.nim_nip || '-'}</p>
                </div>
                <div>
                  <span className="block text-slate-400 font-semibold text-xs mb-1">Email</span>
                  <p className="font-bold text-slate-800">{user?.email || '-'}</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-[10px] font-extrabold tracking-wider uppercase mb-2">
                    <Sparkles className="w-3 h-3" /> Riwayat Pengajuan Saya
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">Daftar Peminjaman Alat</h2>
                </div>
                <Link
                  to="/borrow"
                  className="bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition inline-flex items-center gap-2 self-start"
                >
                  Ajukan Peminjaman Alat <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {error ? (
                <ErrorState message={error} onRetry={refetch} />
              ) : isLoading ? (
                <SkeletonTable rows={3} columns={4} />
              ) : !myBorrowings || myBorrowings.length === 0 ? (
                <EmptyState
                  title="Belum ada riwayat peminjaman"
                  description="Ajukan peminjaman alat melalui Form Pinjam agar statusnya tercatat di sini."
                />
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Alat</th>
                        <th className="px-4 py-3">Jumlah</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {myBorrowings.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {item.equipment?.name || '-'}
                            </p>
                            <p className="text-xs text-slate-500">{item.purpose}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-700">{item.quantity} unit</td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {formatDate(item.borrow_date)} s/d {formatDate(item.return_date)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={item.status} />
                            {item.rejection_reason ? (
                              <p className="mt-1 text-xs text-rose-600">
                                Alasan: {item.rejection_reason}
                              </p>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </main>
        </div>

        <footer className="bg-blue-900 text-white text-center py-8 border-t border-blue-950 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-xs space-y-2">
            <p className="font-bold text-sm">LabLend Undiksha</p>
            <p className="text-blue-200 text-[11px]">
              Platform Informasi Peminjaman Peralatan Laboratorium Universitas Pendidikan Ganesha.
            </p>
            <p className="text-blue-300/60 text-[10px] pt-4">
              © 2026 LabLend Undiksha. Universitas Pendidikan Ganesha.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
