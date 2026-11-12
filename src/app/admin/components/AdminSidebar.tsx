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
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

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
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-blue-600 text-white rounded-lg shadow-lg"
      >
        {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen bg-gray-900 text-white w-64 flex flex-col transition-transform duration-300 z-40 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-800">
          <Link to="/admin" className="flex items-center gap-3">
            <img src={logo} alt="DIU Logo" className="w-10 h-10" />
            <div>
              <h2 className="text-xl">Admin Panel</h2>
              <p className="text-xs text-gray-400">DIU Transport</p>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`flex items-center gap-3 px-6 py-3 transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white border-l-4 border-green-500'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Back to Site */}
        <div className="space-y-3 border-t border-gray-800 p-6">
          {user && (
            <div className="rounded-lg bg-gray-800 px-3 py-2 text-sm text-gray-300">
              <div className="font-medium text-white">{user.name}</div>
              <div className="text-xs text-gray-400">{user.email}</div>
            </div>
          )}
          <button
            onClick={() => logout()}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm text-gray-200 transition-colors hover:bg-gray-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
          <Link
            to="/"
            className="block rounded-lg bg-green-600 px-4 py-2 text-center transition-colors hover:bg-green-700"
          >
            Back to Website
          </Link>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
}
