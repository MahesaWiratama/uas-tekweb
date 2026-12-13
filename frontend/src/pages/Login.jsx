import { useState } from 'react';
import { FlaskConical, ShieldCheck, User } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { USE_MOCK, USER_ROLES } from '../constants/apiEndpoints';
import { useAuthStore } from '../store/useAuthStore';

const DEMO_CREDENTIALS = {
  [USER_ROLES.LABORAN]: {
    email: 'laboran@undiksha.ac.id',
    password: 'password123',
  },
  [USER_ROLES.MAHASISWA]: {
    email: 'mahasiswa@undiksha.ac.id',
    password: 'password123',
  },
};

export function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated && role === USER_ROLES.LABORAN) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (isAuthenticated && role === USER_ROLES.MAHASISWA) {
    return <Navigate to="/mahasiswa/dashboard" replace />;
  }

  const navigateByRole = (userRole) => {
    const redirectTarget = location.state?.from?.pathname;
    if (redirectTarget && redirectTarget !== '/login') {
      if (redirectTarget.startsWith('/admin') && userRole !== USER_ROLES.LABORAN) {
        navigate('/unauthorized', { replace: true });
        return;
      }
      navigate(redirectTarget, { replace: true });
      return;
    }

    if (userRole === USER_ROLES.LABORAN) {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    navigate('/mahasiswa/dashboard', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await login({ email, password });
      navigateByRole(result?.user?.role);
    } catch {
      // Pesan error sudah disimpan di useAuthStore.error
    }
  };

  const handleQuickLogin = async (selectedRole) => {
    try {
      const credentials = USE_MOCK ? { role: selectedRole } : DEMO_CREDENTIALS[selectedRole];
      if (!USE_MOCK && credentials) {
        setEmail(credentials.email);
        setPassword(credentials.password);
      }
      const result = await login(credentials);
      navigateByRole(result?.user?.role);
    } catch {
      // Pesan error sudah disimpan di useAuthStore.error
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
            <p className="text-xs text-slate-500">Sistem Peminjaman Alat Laboratorium</p>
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
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="laboran@undiksha.ac.id / mahasiswa@undiksha.ac.id"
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
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-900 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition hover:bg-blue-950 disabled:opacity-50"
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pilih Akses Cepat (Akun Demo)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin(USER_ROLES.MAHASISWA)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900 transition hover:bg-blue-100 disabled:opacity-50"
            >
              <User className="h-4 w-4 text-blue-900" />
              Mahasiswa
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleQuickLogin(USER_ROLES.LABORAN)}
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
