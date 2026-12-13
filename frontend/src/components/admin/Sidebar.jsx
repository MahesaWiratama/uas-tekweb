import {
  ClipboardCheck,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Package,
  PackageCheck,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';

const ADMIN_NAV_ITEMS = [
  {
    to: '/admin/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    to: '/admin/equipments',
    label: 'Data Peralatan',
    icon: Package,
  },
  {
    to: '/admin/approvals',
    label: 'Approval Peminjaman',
    icon: ClipboardCheck,
  },
  {
    to: '/admin/returns',
    label: 'List Pengembalian',
    icon: PackageCheck,
  },
];

const ASIDE_BASE_CLASS = [
  'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200',
  'bg-white transition-transform duration-200 lg:static lg:translate-x-0',
].join(' ');
const LOGOUT_BTN_CLASS = [
  'flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200',
  'px-3 py-2 text-sm font-medium text-slate-700 transition',
  'hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700',
].join(' ');

export function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {isOpen ? (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      ) : null}

      <aside className={`${ASIDE_BASE_CLASS} ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">LabFlow Admin</p>
              <p className="text-xs text-slate-500">Panel Laboran</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Navigasi Admin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.name || 'Laboran'}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email || 'laboran@lab.univ.ac.id'}
            </p>
          </div>

          <button type="button" onClick={handleLogout} className={LOGOUT_BTN_CLASS}>
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
