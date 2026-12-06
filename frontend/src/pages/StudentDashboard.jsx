import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function StudentDashboard() {
  const [student, setStudent] = useState({
    name: 'Ariel Fadly Purba',
    nim: '2305001001',
    email: 'arielfadly@undiksha.ac.id',
    prodi: 'Ilmu Komputer (Undiksha)'
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('student_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setStudent((prev) => ({ ...prev, ...parsed }));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    useAuthStore.setState({
      isAuthenticated: false,
      role: null,
      user: null,
      error: null
    });

    window.location.replace('/login');
  };

  return (
    <>
      <Helmet>
        <title>Dashboard Mahasiswa — LabLend Undiksha</title>
      </Helmet>

      <div className="min-h-screen bg-slate-100/70 flex flex-col justify-between font-sans">
        <div>
          {/* NAVBAR ATAS KHUSUS DASHBOARD MAHASISWA WITH LOGO UNDIKSHA */}
          <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
              <Link to="/" className="flex items-center gap-3 font-extrabold text-lg text-slate-900 group">
                <img
                  src="/logo-undiksha.png"
                  alt="Logo Undiksha"
                  className="w-9 h-9 object-contain mix-blend-multiply drop-shadow-sm transition group-hover:scale-105"
                  onError={(e) => {
                    e.target.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Logo_Undiksha.png/600px-Logo_Undiksha.png";
                  }}
                />
                <span>LabLend<span className="text-blue-900">Undiksha</span></span>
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
            {/* TOMBOL KEMBALI */}
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-900 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Utama
              </Link>
            </div>

            {/* HERO BANNER BIRU */}
            <div className="bg-blue-900 text-white p-8 sm:p-10 rounded-2xl shadow-lg relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-700/30 rounded-full blur-2xl"></div>
              <div className="relative z-10 max-w-2xl">
                <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider block mb-2">
                  Dashboard Mahasiswa
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
                  Halo, Mahasiswa LabLend!
                </h1>
                <p className="text-blue-100 text-xs sm:text-sm leading-relaxed">
                  Selamat datang di LabLend Undiksha. Temukan informasi peralatan praktikum dan kelola pengajuan peminjaman alat sesuai kebutuhan akademismu.
                </p>
              </div>
            </div>

            {/* KOTAK PROFIL MAHASISWA */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-base font-bold text-slate-900 mb-1">Profil Mahasiswa</h2>
              <p className="text-xs text-slate-500 mb-6">Informasi akun mahasiswa yang terdaftar di LabLend Undiksha.</p>

              <div className="border-t border-slate-100 pt-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
                <div>
                  <span className="block text-slate-400 font-semibold text-xs mb-1">Nama Lengkap</span>
                  <p className="font-bold text-slate-800">{student.name}</p>
                </div>

                <div>
                  <span className="block text-slate-400 font-semibold text-xs mb-1">Email / NIM</span>
                  <p className="font-bold text-slate-800">{student.email}</p>
                </div>
              </div>
            </div>

            {/* CARD REKOMENDASI AI & AJUKAN PINJAM */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-900 text-[10px] font-extrabold tracking-wider uppercase mb-3">
                  <Sparkles className="w-3 h-3" /> AI Recommendation
                </span>
                <h3 className="text-lg font-bold text-slate-900">Temukan Peralatan Praktikum yang Cocok Untukmu</h3>
                <p className="text-slate-500 text-xs leading-relaxed mt-1">
                  Tidak perlu mencari satu per satu. Gunakan fitur rekomendasi alat praktikum berdasarkan modul perkuliahan yang sedang kamu jalani.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/borrow"
                  className="bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition inline-flex items-center gap-2"
                >
                  Ajukan Peminjaman Alat <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </main>
        </div>

        {/* FOOTER BAWAH */}
        <footer className="bg-blue-900 text-white text-center py-8 border-t border-blue-950 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-xs space-y-2">
            <p className="font-bold text-sm">LabLend Undiksha</p>
            <p className="text-blue-200 text-[11px]">Platform Informasi Peminjaman Peralatan Laboratorium Universitas Pendidikan Ganesha.</p>
            <p className="text-blue-300/60 text-[10px] pt-4">© 2026 LabLend Undiksha. Universitas Pendidikan Ganesha.</p>
          </div>
        </footer>
      </div>
    </>
  );
}