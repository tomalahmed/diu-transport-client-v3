import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, Users, Route, TrendingUp, Clock, MapPin, AlertCircle } from 'lucide-react';
import { LoadingScreen } from '../../components/LoadingScreen';
import { apiGet } from '../../lib/api';
import type { DashboardStats } from '../../lib/types';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import {
  adminBadgeBaseClass,
  adminMonoClass,
  adminStatusChipClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
} from '../ui';

const statMeta = [
  {
    key: 'totalBuses' as const,
    label: 'Total Buses',
    icon: Bus,
    iconClass: 'text-transit-primary',
    iconWrapClass: 'bg-transit-primary/10',
    changeKey: 'totalBuses' as const,
  },
  {
    key: 'activeRoutes' as const,
    label: 'Active Routes',
    icon: Route,
    iconClass: 'text-emerald-600 dark:text-emerald-300',
    iconWrapClass: 'bg-emerald-500/10',
    changeKey: 'activeRoutes' as const,
  },
  {
    key: 'dailyPassengers' as const,
    label: 'Daily Passengers',
    icon: Users,
    iconClass: 'text-sky-600 dark:text-sky-300',
    iconWrapClass: 'bg-sky-500/10',
    changeKey: 'dailyPassengers' as const,
  },
  {
    key: 'busesOnline' as const,
    label: 'Buses Online',
    icon: MapPin,
    iconClass: 'text-amber-600 dark:text-amber-300',
    iconWrapClass: 'bg-amber-500/10',
    changeKey: 'busesOnline' as const,
  },
];

const quickStatMeta = [
  {
    key: 'onTimePerformance' as const,
    label: 'On-Time Performance',
    icon: TrendingUp,
    accentClass: 'border-t-emerald-500/60',
    iconClass: 'text-emerald-600 dark:text-emerald-300',
  },
  {
    key: 'totalTrips' as const,
    label: 'Total Trips This Month',
    icon: Users,
    accentClass: 'border-t-transit-primary/60',
    iconClass: 'text-transit-primary',
  },
  {
    key: 'averageWaitTime' as const,
    label: 'Average Wait Time',
    icon: Clock,
    accentClass: 'border-t-amber-500/60',
    iconClass: 'text-amber-600 dark:text-amber-300',
  },
];

function formatNumber(value: number) {
  return value.toLocaleString();
}

function busStatusChipClass(status: string) {
  return status === 'On Time' ? adminStatusChipClass.success : adminStatusChipClass.warning;
}

function activityTypeClasses(type: 'info' | 'warning' | 'success') {
  if (type === 'success') {
    return {
      wrap: 'bg-emerald-500/10',
      icon: 'text-emerald-600 dark:text-emerald-300',
    };
  }
  if (type === 'warning') {
    return {
      wrap: 'bg-amber-500/10',
      icon: 'text-amber-600 dark:text-amber-300',
    };
  }
  return {
    wrap: 'bg-cyan-500/10',
    icon: 'text-cyan-600 dark:text-cyan-300',
  };
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadStats() {
      try {
        setLoading(true);
        const data = await apiGet<DashboardStats>('/stats', true);

        if (isMounted) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard stats');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingScreen variant="section" label="Loading dashboard…" className="p-8" />;
  }

  if (error || !stats) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8">
        <p className="font-mono text-sm text-red-600 dark:text-red-300">
          {error || 'Dashboard data unavailable'}
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="OPS / TELEMETRY"
        title="Dashboard Overview"
        description="Welcome to DIU Transport Admin Panel"
      />

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statMeta.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <AdminCard rim className="h-full">
              <div className="mb-4 flex items-start justify-between">
                <div className={`rounded-xl p-3 ${item.iconWrapClass}`}>
                  <item.icon className={`h-6 w-6 ${item.iconClass}`} />
                </div>
              </div>
              <div className={`mb-1 text-3xl font-semibold tracking-tight ${adminMonoClass}`}>
                {formatNumber(stats[item.key])}
              </div>
              <div className="mb-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
                {item.label}
              </div>
              <div className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                {stats.changes[item.changeKey]}
              </div>
            </AdminCard>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AdminCard rim>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <Bus className="h-5 w-5" />
              </span>
              Active Buses
            </h2>
            <div className="overflow-x-auto">
              <table className={adminTableClass}>
                <thead className={adminTableHeadClass}>
                  <tr>
                    <th className={adminTableHeadCellClass}>Bus ID</th>
                    <th className={adminTableHeadCellClass}>Route</th>
                    <th className={adminTableHeadCellClass}>Status</th>
                    <th className={adminTableHeadCellClass}>Occupancy</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.activeBuses.map((bus, index) => (
                    <motion.tr
                      key={bus.id}
                      className={adminTableRowClass}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className={`${adminTableCellClass} ${adminMonoClass}`}>{bus.id}</td>
                      <td className={adminTableCellClass}>{bus.route}</td>
                      <td className={adminTableCellClass}>
                        <span className={`${adminBadgeBaseClass} ${busStatusChipClass(bus.status)}`}>
                          {bus.status}
                        </span>
                      </td>
                      <td className={adminTableCellClass}>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-full max-w-[80px] rounded-full bg-transit-surface-low">
                            <div
                              className="h-2 rounded-full bg-transit-primary"
                              style={{
                                width: `${bus.capacity > 0 ? (bus.passengers / bus.capacity) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                            {bus.passengers}/{bus.capacity}
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <AdminCard rim>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <Clock className="h-5 w-5" />
              </span>
              Recent Activities
            </h2>
            <div className="space-y-4">
              {stats.recentActivities.length === 0 ? (
                <p className="text-sm text-transit-on-surface-variant">No recent activity yet</p>
              ) : (
                stats.recentActivities.map((activity, index) => {
                  const typeClasses = activityTypeClasses(activity.type);
                  return (
                    <motion.div
                      key={activity.id}
                      className="flex items-start gap-3 border-b border-transit-outline-variant/30 pb-4 last:border-0 last:pb-0"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <div
                        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${typeClasses.wrap}`}
                      >
                        <AlertCircle className={`h-4 w-4 ${typeClasses.icon}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-transit-on-surface">{activity.message}</p>
                        <p className={`mt-1 text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                          {activity.time}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </AdminCard>
        </motion.div>
      </div>

      <motion.div
        className="mt-8 grid gap-6 md:grid-cols-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        {quickStatMeta.map((item) => (
          <AdminCard
            key={item.key}
            className={`border-t-2 ${item.accentClass}`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-transit-surface-low ${item.iconClass}`}>
                <item.icon className="h-5 w-5" />
              </span>
            </div>
            <div className={`mb-1 text-2xl font-semibold tracking-tight ${adminMonoClass}`}>
              {stats.quickStats[item.key]}
            </div>
            <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
              {item.label}
            </div>
          </AdminCard>
        ))}
      </motion.div>
    </div>
  );
}
