import { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { motion } from 'motion/react';
import { RouteFade } from '../components/RouteFade';
import { ColorModeToggle } from '../components/ColorModeToggle';
import { useAuth } from '../context/AuthContext';
import { AdminSidebar } from './components/AdminSidebar';
import { currentAdminNav } from './nav';
import { adminPageShellClass } from './ui';

const SIDEBAR_KEY = 'diu-admin-sidebar';

export function AdminLayout() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = currentAdminNav(location.pathname);
  const CurrentIcon = current.icon;

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open');
    } catch {
      // Ignore storage failures; the toggle still works for this visit.
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (loading) {
    return null;
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return (
    <div className={`flex h-screen overflow-hidden ${adminPageShellClass}`}>
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() => setCollapsed((open) => !open)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-transit-outline-variant/40 bg-transit-surface/90 px-3 backdrop-blur-md sm:px-4">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-transit-on-surface transition-colors hover:bg-transit-surface-high lg:hidden"
            aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((open) => !open)}
            className="hidden h-10 w-10 items-center justify-center rounded-xl text-transit-on-surface transition-colors hover:bg-transit-surface-high lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>

          <motion.span
            key={current.path}
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${current.tint}`}
          >
            <CurrentIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
          </motion.span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-transit-on-surface">{current.name}</p>
            <p className="font-mono text-[10px] tracking-[0.12em] text-transit-on-surface-variant uppercase">
              DIU Transport
            </p>
          </div>

          <div className="ml-auto">
            <ColorModeToggle />
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-auto">
          <RouteFade>
            <Outlet />
          </RouteFade>
        </main>
      </div>
    </div>
  );
}
