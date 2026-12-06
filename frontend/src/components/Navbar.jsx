import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, User, Clock } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isStudentLoggedIn, setIsStudentLoggedIn] = useState(false);
  const [studentData, setStudentData] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('student_token');
    const user = localStorage.getItem('student_user');
    if (token && user) {
      setIsStudentLoggedIn(true);
      try {
        setStudentData(JSON.parse(user));
      } catch {
        setStudentData(null);
      }
    } else {
      setIsStudentLoggedIn(false);
      setStudentData(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsStudentLoggedIn(false);
    setStudentData(null);
    navigate('/login', { replace: true });
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-800 shadow-sm font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-3 font-extrabold text-lg tracking-tight text-slate-900 group">
          <img
            src="/logo-undiksha.png"
            alt="Logo Undiksha"
            className="w-9 h-9 object-contain mix-blend-multiply transition group-hover:scale-105"
            onError={(e) => {
              e.target.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Logo_Undiksha.png/600px-Logo_Undiksha.png";
            }}
          />
          <span>LabLend<span className="text-blue-900">Undiksha</span></span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-semibold transition hover:text-blue-900 ${location.pathname === '/' ? 'text-blue-900 font-bold' : 'text-slate-600'}`}
          >
            Beranda
          </Link>

          <a
            href="/#katalog"
            className="text-sm font-semibold text-slate-600 hover:text-blue-900 transition"
          >
            Katalog Alat
          </a>

          <Link
            to="/borrow"
            className={`text-sm font-semibold transition hover:text-blue-900 ${location.pathname === '/borrow' ? 'text-blue-900 font-bold' : 'text-slate-600'}`}
          >
            Form Pinjam
          </Link>

          {isStudentLoggedIn ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <Link
                to="/mahasiswa/dashboard"
                className="flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-blue-50 px-3 py-2 rounded-xl hover:bg-blue-100 transition border border-blue-100"
              >
                <Clock className="w-3.5 h-3.5" /> Pinjaman Saya
              </Link>

              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                <User className="w-3.5 h-3.5 text-blue-900" />
                <span>{studentData?.name || 'Mahasiswa'}</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-blue-900 hover:bg-blue-950 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-blue-900/20 transition duration-200"
            >
              <LogIn className="w-4 h-4" /> Masuk Mahasiswa
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}