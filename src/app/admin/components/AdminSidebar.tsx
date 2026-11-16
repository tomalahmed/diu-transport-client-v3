import { Link, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Bus,
  Route,
  Clock,
  Users,
  MapPin,
  Settings,
  BarChart3,
  Menu,
  X,
  LogOut,
  CalendarClock,
  ClipboardCheck,
  Ticket,
  Banknote,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ColorModeToggle } from '../../components/ColorModeToggle';
import { Button } from '../../components/ui/button';
import { isAdminNavActive } from '../ui';

const logo = new URL('../../../assets/logo.png', import.meta.url).href;

const menuItems = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Buses', path: '/admin/buses', icon: Bus },
  { name: 'Routes', path: '/admin/routes', icon: Route },
  { name: 'Schedules', path: '/admin/schedules', icon: Clock },
  { name: 'Trips', path: '/admin/trips', icon: CalendarClock },
  { name: 'Boarding', path: '/admin/boarding', icon: ClipboardCheck },
  { name: 'Bookings', path: '/admin/bookings', icon: Ticket },
  { name: 'Fines', path: '/admin/fines', icon: Banknote },
  { name: 'Live Tracking', path: '/admin/tracking', icon: MapPin },
  { name: 'Users', path: '/admin/users', icon: Users },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export function AdminSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-4 left-4 z-50 rounded-lg border border-transit-outline-variant/40 bg-transit-primary p-2 text-transit-on-primary shadow-lg lg:hidden"
        aria-label={isMobileOpen ? 'Close admin menu' : 'Open admin menu'}
      >
        {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      <aside
        className={`fixed top-0 left-0 z-40 flex h-screen w-64 flex-col border-r border-transit-outline-variant/40 bg-transit-surface-low text-transit-on-surface transition-transform duration-300 lg:sticky ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="border-b border-transit-outline-variant/40 p-6">
          <Link to="/admin" className="flex items-center gap-3">
            <img src={logo} alt="DIU Logo" className="h-10 w-10" />
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-transit-on-surface">
                Admin Panel
              </h2>
              <p className="font-mono text-[11px] tracking-[0.08em] text-transit-on-surface-variant uppercase">
                DIU Transport
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          {menuItems.map((item) => {
            const isActive = isAdminNavActive(location.pathname, item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                  isActive
                    ? 'border-l-4 border-transit-tertiary bg-transit-primary text-transit-on-primary'
                    : 'border-l-4 border-transparent text-transit-on-surface-variant hover:bg-transit-surface-high/60 hover:text-transit-on-surface'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-transit-outline-variant/40 p-6">
          {user && (
            <div className="rounded-lg border border-transit-outline-variant/30 bg-transit-surface px-3 py-2 text-sm">
              <div className="font-medium text-transit-on-surface">{user.name}</div>
              <div className="font-mono text-xs text-transit-on-surface-variant">{user.email}</div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
              Theme
            </span>
            <ColorModeToggle />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => logout()}
            className="w-full justify-center border-transit-outline-variant/50 bg-transit-surface text-transit-on-surface hover:bg-transit-surface-high"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>

          <Button asChild className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container">
            <Link to="/">Back to Website</Link>
          </Button>
        </div>
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden
        />
      )}
    </>
  );
}
