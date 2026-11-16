import { Navigate, Outlet, useLocation } from 'react-router';
import { AdminSidebar } from './components/AdminSidebar';
import { useAuth } from '../context/AuthContext';
import { adminPageShellClass } from './ui';

export function AdminLayout() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${adminPageShellClass}`}>
        <p className="font-mono text-sm tracking-wide text-transit-on-surface-variant">
          Checking admin session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return (
    <div className={`flex min-h-screen ${adminPageShellClass}`}>
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
