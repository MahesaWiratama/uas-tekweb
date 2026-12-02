import { Link } from 'react-router-dom';
import { Wrench, Search, FileText } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-400">
          <Wrench className="w-6 h-6" />
          <span>LabLend<span className="text-white">Undiksha</span></span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-1.5 text-sm font-medium hover:text-blue-400 transition">
            <Search className="w-4 h-4" /> Katalog Alat
          </Link>
          <Link to="/borrow" className="flex items-center gap-1.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            <FileText className="w-4 h-4" /> Form Pinjam
          </Link>
        </div>
      </div>
    </nav>
  );
}