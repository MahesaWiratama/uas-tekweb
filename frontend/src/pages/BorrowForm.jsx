import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FileUp, Calendar, Package, Send, Sparkles } from 'lucide-react';
import { dummyEquipments } from '../data/equipments';

export default function BorrowForm() {
  const [selectedEquipment, setSelectedEquipment] = useState(dummyEquipments[0].id);
  const [quantity, setQuantity] = useState(1);
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Form peminjaman berhasil dikirim! (Nanti dihubungkan ke Backend Oomen/Nanda)');
  };

  return (
    <>
      <Helmet>
        <title>Form Pengajuan Peminjaman Alat — LabLend Undiksha</title>
        <meta name="description" content="Formulir pengajuan peminjaman alat laboratorium praktikum mahasiswa Undiksha." />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-6 mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Form Pengajuan Peminjaman</h1>
              <p className="text-slate-500 text-sm mt-1">Isi data di bawah ini untuk mengajukan peminjaman alat lab.</p>
            </div>
            <button
              type="button"
              onClick={() => alert('Fitur Rekomendasi AI akan dihubungkan dengan API Nanda!')}
              className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold px-3 py-2 rounded-xl transition border border-indigo-200"
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Rekomendasi AI
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Pilih Alat */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Pilih Peralatan Lab</label>
              <select
                value={selectedEquipment}
                onChange={(e) => setSelectedEquipment(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {dummyEquipments.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.category}) — Stok: {item.stock}
                  </option>
                ))}
              </select>
            </div>

            {/* Jumlah Unit */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Jumlah Unit (Pinjam)</label>
              <div className="relative">
                <Package className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Tanggal Pinjam & Kembali */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal Peminjaman</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    required
                    value={borrowDate}
                    onChange={(e) => setBorrowDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tanggal Pengembalian</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    required
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Upload Berkas / Surat Izin */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Upload Berkas KTM / Surat Izin (PDF/JPG)</label>
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-blue-500 transition bg-slate-50">
                <FileUp className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer text-sm font-semibold text-blue-600 hover:text-blue-700">
                  {file ? file.name : "Klik untuk unggah berkas"}
                </label>
                <p className="text-xs text-slate-400 mt-1">Maksimal ukuran file: 5MB</p>
              </div>
            </div>

            {/* Keperluan / Catatan */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Keperluan Praktikum / Catatan Tambahan</label>
              <textarea
                rows="3"
                placeholder="Contoh: Untuk Praktikum Jaringan Komputer Modul 3..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              ></textarea>
            </div>

            {/* Tombol Submit */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 shadow"
            >
              <Send className="w-4 h-4" /> Kirim Pengajuan Peminjaman
            </button>
          </form>
        </div>
      </div>
    </>
  );
}