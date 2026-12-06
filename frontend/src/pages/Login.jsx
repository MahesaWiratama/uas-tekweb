import { useState } from 'react';
import { FlaskConical, ShieldCheck, User } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { USE_MOCK, USER_ROLES } from '../constants/apiEndpoints';
import { useAuthStore } from '../store/useAuthStore';

const INPUT_CLASS = [
  'w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm',
  'outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100',
].join(' ');
const SUBMIT_BTN_CLASS = [
  'w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold',
  'text-white transition hover:bg-indigo-700 disabled:opacity-50',
].join(' ');
const LABORAN_QUICK_BTN_CLASS = [
  'inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200',
  'bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100',
].join(' ');
const MAHASISWA_QUICK_BTN_CLASS = [
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200',
  'bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100',
].join(' ');

export function Login() {
  const navigate = useNavigate();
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

  if (isAuthenticated && role !== USER_ROLES.LABORAN) {
    return <Navigate to="/unauthorized" replace />;
  }

  const navigateByRole = (userRole) => {
    if (userRole === USER_ROLES.LABORAN) {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    navigate('/unauthorized', { replace: true });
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
      const result = await login({ role: selectedRole });
      navigateByRole(result?.user?.role);
    } catch {
      // Pesan error sudah disimpan di useAuthStore.error
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <FlaskConical className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Masuk LabFlow</h1>
            <p className="text-sm text-slate-500">Sistem Peminjaman Alat Laboratorium</p>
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
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="laboran@undiksha.ac.id"
              required
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan kata sandi"
              required
              className={INPUT_CLASS}
            />
          </div>

          <button type="submit" disabled={isLoading} className={SUBMIT_BTN_CLASS}>
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {USE_MOCK ? (
          <div className="mt-6 border-t border-slate-200 pt-5">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              Uji Cepat Role (Tahap Mock)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin(USER_ROLES.LABORAN)}
                className={LABORAN_QUICK_BTN_CLASS}
              >
                <ShieldCheck className="h-4 w-4" />
                Masuk Laboran
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin(USER_ROLES.MAHASISWA)}
                className={MAHASISWA_QUICK_BTN_CLASS}
              >
                <User className="h-4 w-4" />
                Masuk Mahasiswa
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
