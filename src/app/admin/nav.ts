import {
  BarChart3,
  BusFront,
  CalendarClock,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  Radar,
  Receipt,
  Route,
  Settings,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { isAdminNavActive } from './ui';

export type AdminNavItem = {
  name: string;
  path: string;
  icon: LucideIcon;
  tint: string;
};

export const adminNavGroups: { label: string; items: AdminNavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      {
        name: 'Dashboard',
        path: '/admin',
        icon: LayoutDashboard,
        tint: 'bg-transit-primary/10 text-transit-primary',
      },
    ],
  },
  {
    label: 'Fleet',
    items: [
      {
        name: 'Buses',
        path: '/admin/buses',
        icon: BusFront,
        tint: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
      },
      {
        name: 'Routes',
        path: '/admin/routes',
        icon: Route,
        tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      },
      {
        name: 'Schedules',
        path: '/admin/schedules',
        icon: Clock,
        tint: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
      },
      {
        name: 'Trips',
        path: '/admin/trips',
        icon: CalendarClock,
        tint: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        name: 'Boarding',
        path: '/admin/boarding',
        icon: ClipboardCheck,
        tint: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
      },
      {
        name: 'Bookings',
        path: '/admin/bookings',
        icon: Ticket,
        tint: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
      },
      {
        name: 'Fines',
        path: '/admin/fines',
        icon: Receipt,
        tint: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
      },
      {
        name: 'Live Tracking',
        path: '/admin/tracking',
        icon: Radar,
        tint: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
      },
    ],
  },
  {
    label: 'System',
    items: [
      {
        name: 'Users',
        path: '/admin/users',
        icon: Users,
        tint: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
      },
      {
        name: 'Analytics',
        path: '/admin/analytics',
        icon: BarChart3,
        tint: 'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300',
      },
      {
        name: 'Settings',
        path: '/admin/settings',
        icon: Settings,
        tint: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
      },
    ],
  },
];

export const adminNavItems = adminNavGroups.flatMap((group) => group.items);

export function currentAdminNav(pathname: string) {
  return adminNavItems.find((item) => isAdminNavActive(pathname, item.path)) ?? adminNavItems[0];
}
