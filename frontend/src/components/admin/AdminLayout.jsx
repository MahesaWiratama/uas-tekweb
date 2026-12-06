import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { USE_MOCK } from '../../constants/apiEndpoints';
import { Toast } from '../common/Toast';
import { Sidebar } from './Sidebar';

const HEADER_CLASS = [
  'sticky top-0 z-20 flex h-16 items-center justify-between',
  'border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6',
].join(' ');
const BADGE_CLASS = [
  'rounded-full border border-amber-200 bg-amber-50 px-3 py-1',
  'text-xs font-medium text-amber-700',
].join(' ');

export function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleOpenSidebar = () => setIsSidebarOpen(true);
  const handleCloseSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar isOpen={isSidebarOpen} onClose={handleCloseSidebar} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={HEADER_CLASS}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleOpenSidebar}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-600">Manajemen Laboratorium</span>
          </div>

          {USE_MOCK ? <span className={BADGE_CLASS}>Mode Data Dummy</span> : null}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <Toast />
    </div>
  );
}
