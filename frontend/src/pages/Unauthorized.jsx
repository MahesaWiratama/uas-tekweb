import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export function Unauthorized() {
  const navigate = useNavigate();
  const role = useAuthStore((state) => state.role);
  const logout = useAuthStore((state) => state.logout);

  const handleSwitchAccount = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Akses Ditolak</h1>
        <p className="mt-2 text-sm text-slate-600">
          Halaman admin hanya dapat diakses oleh akun dengan role{' '}
          <span className="font-semibold text-slate-900">laboran</span>. Role
          Anda saat ini:{' '}
          <span className="font-semibold text-rose-600">
            {role || 'tidak diketahui'}
          </span>
          .
        </p>

        <button
          type="button"
          onClick={handleSwitchAccount}
          className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Kembali ke Halaman Login
        </button>
      </div>
    </div>
  );
}
