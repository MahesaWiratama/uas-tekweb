import { useState } from 'react';
import { FlaskConical, ShieldCheck, User } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { USER_ROLES } from '../constants/apiEndpoints';
import { useAuthStore } from '../store/useAuthStore';

export function Login() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('laboran@lab.univ.ac.id');
  const [password, setPassword] = useState('password123');

  const saveStudentSession = (userObj) => {
    localStorage.setItem('student_token', 'mock-student-token-123');
    localStorage.setItem(
      'student_user',
      JSON.stringify({
        name: userObj?.name || 'Ariel Fadly Purba',
        nim: userObj?.nim || '2305001001',
        email: userObj?.email || email,
      }),
    );
  };

  if (isAuthenticated && role === USER_ROLES.LABORAN) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (isAuthenticated && role === USER_ROLES.MAHASISWA) {
    return <Navigate to="/mahasiswa/dashboard" replace />;
  }

  const handleStudentLogin = () => {
    useAuthStore.setState({
      isAuthenticated: true,
      role: USER_ROLES.MAHASISWA || 'MAHASISWA',
      user: {
        name: 'Ariel Fadly Purba',
        email: email || 'arielfadly@undiksha.ac.id',
        role: USER_ROLES.MAHASISWA || 'MAHASISWA',
      },
      error: null,
      isLoading: false,
    });
    saveStudentSession({ name: 'Ariel Fadly Purba', nim: '2305001001' });
    navigate('/mahasiswa/dashboard', { replace: true });
  };

  const handleLaboranLogin = async () => {
    localStorage.removeItem('student_token');
    localStorage.removeItem('student_user');
    try {
      await login({ email, password, role: USER_ROLES.LABORAN });
      navigate('/admin/dashboard', { replace: true });
    } catch {
      // Pesan error sudah otomatis disimpan di state `error` milik useAuthStore
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (email.toLowerCase().includes('laboran')) {
      await handleLaboranLogin();
    } else {
      handleStudentLogin();
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-900 text-white shadow-md shadow-blue-900/30">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Masuk LabLend Undiksha</h1>
            <p className="text-xs text-slate-500">
              Sistem Peminjaman Alat Laboratorium
            </p>
          </div>
        </div>

        {error ? (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Email / NIM
            </label>
            <input
              id="login-email"
              type="text"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="laboran@lab.univ.ac.id / 2305001001"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-950 shadow-md shadow-blue-900/20 disabled:opacity-50"
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pilih Akses Cepat
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleStudentLogin}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 transition hover:bg-blue-100"
            >
              <User className="h-4 w-4 text-blue-900" />
              Mahasiswa
            </button>

            <button
              type="button"
              onClick={handleLaboranLogin}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4 text-slate-600" />
              Laboran
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}