import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  Search, Filter, ArrowRight, Wrench, ShieldCheck, 
  Clock, HelpCircle, ChevronDown, Sparkles, 
  Cpu, Network, Zap, FileText
} from 'lucide-react';
import { dummyEquipments } from '../data/equipments';

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua');
  const [activeFaq, setActiveFaq] = useState(null);

  // Filter pencarian & kategori
  const filteredItems = dummyEquipments.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'Semua' || item.category === category;
    return matchSearch && matchCat;
  });

  // Data FAQ Accordion
  const faqs = [
    {
      q: "Siapa saja yang boleh meminjam alat di LabLend?",
      a: "Seluruh mahasiswa aktif Jurusan Teknik Informatika Undiksha yang sedang menempuh mata kuliah praktikum atau tugas akhir."
    },
    {
      q: "Berapa lama batas maksimal peminjaman alat?",
      a: "Durasi peminjaman standar adalah 3 hingga 7 hari kerja tergantung jenis alat dan persetujuan dari Laboran/Kalab."
    },
    {
      q: "Bagaimana jika alat yang dipinjam mengalami kerusakan?",
      a: "Peminjam wajib melaporkan kondisi alat kepada Laboran saat pengembalian dan bertanggung jawab melakukan perbaikan atau penggantian sesuai regulasi jurusan."
    },
    {
      q: "Apakah pengajuan peminjaman bisa langsung disetujui?",
      a: "Pengajuan akan diverifikasi oleh Admin/Laboran terlebih dahulu melalui Dashboard Pengelola sebelum statusnya berubah menjadi 'Approved'."
    }
  ];

  return (
    <>
      <Helmet>
        <title>LabLend Undiksha — Portal Peminjaman Alat Laboratorium</title>
        <meta name="description" content="Sistem Informasi Peminjaman Peralatan Laboratorium Praktikum Teknik Informatika Universitas Pendidikan Ganesha." />
      </Helmet>

      {/* 1. HERO SECTION (DENGAN AKSEN BIRU TUA UNDIKSHA) */}
      <section className="relative bg-white text-slate-900 border-b border-slate-200 overflow-hidden font-sans">
        {/* Foto Background Gedung Undiksha dengan Gradasi Putih Transparan */}
        <div className="absolute inset-0 z-0 flex justify-end">
          <img 
            src="/undiksha.jpg" 
            alt="Gedung Kampus Undiksha" 
            className="w-full lg:w-3/5 h-full object-cover opacity-20 lg:opacity-35"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1920&auto=format&fit=crop";
            }}
          />
          {/* Overlay Gradasi Putih Lembut */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/95 to-white/40"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-blue-900" /> Portal Resmi Praktikum Undiksha
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6">
              Sistem Peminjaman Alat <span className="text-blue-900">Laboratorium</span>
            </h1>
            
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-8">
              Cari dan ajukan peminjaman peralatan praktikum untuk kebutuhan mata kuliah Jurusan Teknik Informatika secara cepat, transparan, dan terintegrasi online.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <a 
                href="#katalog" 
                className="bg-blue-900 hover:bg-blue-950 text-white font-bold px-6 py-3.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-blue-900/20 text-sm"
              >
                <Search className="w-4 h-4" /> Jelajahi Katalog
              </a>
              <Link 
                to="/borrow" 
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold px-6 py-3.5 rounded-xl transition flex items-center gap-2 text-sm"
              >
                <FileText className="w-4 h-4 text-slate-500" /> Ajukan Form Pinjam
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HIGHLIGHT KATEGORI LAB */}
      <section className="py-14 bg-slate-50/70 border-b border-slate-200 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2 text-center">Fasilitas Laboratorium</p>
          <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-8">Kategori Alat Praktikum</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div 
              onClick={() => { setCategory('Lab Jaringan Komputer'); document.getElementById('katalog')?.scrollIntoView({behavior:'smooth'}); }}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-900 hover:shadow-md transition cursor-pointer group"
            >
              <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-900 group-hover:text-white transition">
                <Network className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">Lab Jaringan Komputer</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Mikrotik, Switch, Tang Crimping, LAN Tester, Router, & perangkat jaringan.</p>
            </div>

            <div 
              onClick={() => { setCategory('Lab Embedded System'); document.getElementById('katalog')?.scrollIntoView({behavior:'smooth'}); }}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-900 hover:shadow-md transition cursor-pointer group"
            >
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-700 group-hover:text-white transition">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">Lab Embedded System</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Oscilloscope, Microcontroller, Sensor Kit, Arduino, & modul IoT praktikum.</p>
            </div>

            <div 
              onClick={() => { setCategory('Lab Electronics'); document.getElementById('katalog')?.scrollIntoView({behavior:'smooth'}); }}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-900 hover:shadow-md transition cursor-pointer group"
            >
              <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-xl flex items-center justify-center mb-4 group-hover:bg-amber-700 group-hover:text-white transition">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">Lab Electronics</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Digital Multimeter, Solder Station, Power Supply, & peralatan elektronika dasar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ALUR PEMINJAMAN (4 LANGKAH) */}
      <section className="py-16 bg-white border-b border-slate-200 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">Prosedur Praktis</p>
            <h2 className="text-3xl font-extrabold text-slate-900">Cara Meminjam Alat Dalam 4 Langkah</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-blue-900 text-white font-extrabold text-sm flex items-center justify-center mb-4">1</span>
              <h4 className="font-bold text-slate-900 mb-2">Cari & Pilih Alat</h4>
              <p className="text-slate-500 text-xs">Pilih peralatan laboratorium yang dibutuhkan sesuai modul perkuliahan.</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-blue-900 text-white font-extrabold text-sm flex items-center justify-center mb-4">2</span>
              <h4 className="font-bold text-slate-900 mb-2">Isi Form & Lampiran</h4>
              <p className="text-slate-500 text-xs">Lengkapi tanggal pinjam dan unggah berkas KTM / Surat Rekomendasi.</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-blue-900 text-white font-extrabold text-sm flex items-center justify-center mb-4">3</span>
              <h4 className="font-bold text-slate-900 mb-2">Verifikasi Admin</h4>
              <p className="text-slate-500 text-xs">Laboran akan meninjau dan menyetujui pengajuan peminjamanmu.</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 relative">
              <span className="w-8 h-8 rounded-full bg-blue-900 text-white font-extrabold text-sm flex items-center justify-center mb-4">4</span>
              <h4 className="font-bold text-slate-900 mb-2">Ambil di Laboratorium</h4>
              <p className="text-slate-500 text-xs">Tunjukkan bukti ACC digital ke petugas untuk mengambil peralatan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. UTAMA: KATALOG ALAT (SEARCH & FILTER REAL-TIME) */}
      <section id="katalog" className="py-16 bg-slate-50/50 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">Katalog Alat</p>
              <h2 className="text-3xl font-extrabold text-slate-900">Daftar Peralatan Laboratorium</h2>
            </div>
            <p className="text-slate-500 text-sm">Menampilkan <strong className="text-slate-800">{filteredItems.length}</strong> peralatan siap pinjam</p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama peralatan lab (misal: Mikrotik, Stripper, Oscilloscope)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-900 text-sm text-slate-900"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-500" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-900"
              >
                <option value="Semua">Semua Kategori Lab</option>
                <option value="Lab Jaringan Komputer">Lab Jaringan Komputer</option>
                <option value="Lab Embedded System">Lab Embedded System</option>
                <option value="Lab Electronics">Lab Electronics</option>
              </select>
            </div>
          </div>

          {/* Grid Equipment Cards */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500 font-medium">Peralatan yang kamu cari tidak ditemukan.</p>
              <button 
                onClick={() => { setSearch(''); setCategory('Semua'); }}
                className="mt-3 text-sm font-bold text-blue-900 hover:underline"
              >
                Reset Filter Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map(item => (
                <div key={item.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition duration-200 flex flex-col group">
                  <div className="relative overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-52 object-cover group-hover:scale-105 transition duration-300" />
                    <span className="absolute top-3 left-3 text-xs font-semibold text-blue-900 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full shadow-sm border border-slate-100">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-blue-900 transition">{item.name}</h3>
                    <p className="text-slate-600 text-xs line-clamp-2 mb-4 flex-1 leading-relaxed">{item.description}</p>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">Stok: <strong className="text-slate-800 font-bold">{item.stock} unit</strong></span>
                      <Link
                        to={`/equipment/${item.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:text-blue-950 bg-blue-50 px-3 py-1.5 rounded-lg transition"
                      >
                        Detail <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="py-16 bg-white border-t border-slate-200 font-sans">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">Pusat Informasi</p>
            <h2 className="text-3xl font-extrabold text-slate-900">Pertanyaan Sering Diajukan (FAQ)</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-4 hover:bg-slate-100/70 transition"
                >
                  <span className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-900 shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${activeFaq === idx ? 'rotate-180 text-blue-900' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 pt-1 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-200/60 bg-white">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. ABOUT / TENTANG LABLEND UNDIKSHA */}
      <section className="py-16 bg-slate-50 border-t border-slate-200 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-blue-900 to-blue-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">Tentang LabLend Undiksha</h2>
              <p className="text-blue-100 text-xs sm:text-sm leading-relaxed mb-6">
                LabLend adalah platform manajemen peminjaman peralatan laboratorium digital yang dirancang khusus untuk mahasiswa Jurusan Teknik Informatika, Universitas Pendidikan Ganesha (Undiksha). Bertujuan mendukung kelancaran kegiatan praktikum dan penelitian akademik.
              </p>
              <div className="flex items-center gap-6 text-xs text-blue-200 font-semibold">
                <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Resmi Undiksha</span>
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> Akses 24/7</span>
              </div>
            </div>
            <Link 
              to="/borrow" 
              className="bg-white hover:bg-slate-100 text-blue-950 font-bold px-8 py-4 rounded-xl shadow-lg shrink-0 transition text-sm"
            >
              Pinjam Alat Sekarang
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER SECTION */}
      <footer className="bg-white text-slate-600 border-t border-slate-200 text-xs py-12 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 font-bold text-slate-900 text-base mb-3">
                <Wrench className="w-5 h-5 text-blue-900" /> LabLend Undiksha
              </div>
              <p className="text-slate-500 leading-relaxed">
                Sistem Peminjaman Alat Praktikum Jurusan Teknik Informatika, Universitas Pendidikan Ganesha.
              </p>
            </div>
            <div>
              <h5 className="font-bold text-slate-900 mb-3">Navigasi</h5>
              <ul className="space-y-2">
                <li><a href="#katalog" className="hover:text-blue-900 transition">Katalog Alat</a></li>
                <li><Link to="/borrow" className="hover:text-blue-900 transition">Form Peminjaman</Link></li>
                <li><Link to="/login" className="hover:text-blue-900 transition">Portal Login Admin</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-slate-900 mb-3">Laboratorium</h5>
              <ul className="space-y-2">
                <li>Lab Jaringan Komputer</li>
                <li>Lab Embedded System</li>
                <li>Lab Electronics</li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-slate-900 mb-3">Lokasi</h5>
              <p className="leading-relaxed text-slate-500">
                Kampus Tengah Undiksha, Jl. Udayana No.11, Singaraja, Bali.
              </p>
            </div>
          </div>
          <div className="text-center text-slate-400">
            © 2026 LabLend Undiksha — Jurusan Teknik Informatika. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}