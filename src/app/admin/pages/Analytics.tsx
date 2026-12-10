import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BarChart3, Bus, Calendar, Clock, FileText, MapPin, Route, TrendingUp, Users } from 'lucide-react';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { apiGet } from '../../lib/api';
import type { DashboardStats } from '../../lib/types';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { adminMonoClass } from '../ui';

const keyMetricMeta = [
  {
    key: 'onTimePerformance' as const,
    label: 'On-Time Performance',
    icon: TrendingUp,
    iconClass: 'text-transit-primary',
    iconWrapClass: 'bg-transit-primary/10',
  },
  {
    key: 'monthlyPassengers' as const,
    label: 'Monthly Passengers',
    icon: Users,
    iconClass: 'text-emerald-600 dark:text-emerald-300',
    iconWrapClass: 'bg-emerald-500/10',
  },
  {
    key: 'dailyTrips' as const,
    label: 'Daily Trips',
    icon: Bus,
    iconClass: 'text-sky-600 dark:text-sky-300',
    iconWrapClass: 'bg-sky-500/10',
  },
  {
    key: 'averageWaitTime' as const,
    label: 'Avg Wait Time',
    icon: Clock,
    iconClass: 'text-amber-600 dark:text-amber-300',
    iconWrapClass: 'bg-amber-500/10',
  },
];

export function Analytics() {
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
          setError(err instanceof Error ? err.message : 'Failed to load analytics');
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
    return <LoadingScreen variant="section" label="Loading analytics…" className="p-8" />;
  }

  if (error || !stats?.analytics) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8">
        <p className="font-mono text-sm text-red-600 dark:text-red-300">
          {error || 'Analytics data unavailable'}
        </p>
      </div>
    );
  }

  const { analytics } = stats;
  const secondaryStats = [
    {
      value: analytics.secondaryStats.tripsToday,
      label: 'Trips Today',
      note: analytics.secondaryStats.tripsTodayNote,
      icon: Calendar,
      iconClass: 'text-transit-primary',
      iconWrapClass: 'bg-transit-primary/10',
    },
    {
      value: analytics.secondaryStats.activeBuses,
      label: 'Active Buses',
      note: analytics.secondaryStats.activeBusesNote,
      icon: MapPin,
      iconClass: 'text-emerald-600 dark:text-emerald-300',
      iconWrapClass: 'bg-emerald-500/10',
    },
    {
      value: analytics.secondaryStats.passengersToday,
      label: 'Passengers Today',
      note: analytics.secondaryStats.passengersTodayNote,
      icon: Users,
      iconClass: 'text-sky-600 dark:text-sky-300',
      iconWrapClass: 'bg-sky-500/10',
    },
  ];

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="OPS / REPORTS"
        title="Analytics & Reports"
        description="Live aggregates from trips, bookings, and fleet status"
      />

      <div className="mb-8 grid gap-6 md:grid-cols-4">
        {keyMetricMeta.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <AdminCard rim className="h-full">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className={`w-fit rounded-xl p-2.5 ${item.iconWrapClass}`}>
                  <item.icon className={`h-6 w-6 ${item.iconClass}`} />
                </div>
              </div>
              <div className={`mb-1 text-3xl font-semibold tracking-tight ${adminMonoClass}`}>
                {analytics.keyMetrics[item.key]}
              </div>
              <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
                {item.label}
              </div>
            </AdminCard>
          </motion.div>
        ))}
      </div>

      <div className="mb-8 grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <AdminCard>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-transit-primary/10 text-transit-primary">
                <BarChart3 className="h-5 w-5" />
              </span>
              Weekly Passenger Trends
            </h2>
            <div className="flex h-64 items-end justify-around gap-4">
              {analytics.weeklyPassengerTrends.map((day, index) => (
                <div key={`${day.day}-${index}`} className="flex flex-1 flex-col items-center gap-2">
                  <motion.div
                    className="w-full rounded-t-lg bg-gradient-to-t from-transit-primary to-emerald-500/80"
                    initial={{ height: 0 }}
                    animate={{ height: `${day.height}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    title={`${day.count} bookings`}
                  />
                  <span className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                    {day.day}
                  </span>
                </div>
              ))}
            </div>
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <AdminCard>
            <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <Route className="h-5 w-5" />
              </span>
              Route Performance
            </h2>
            <div className="space-y-4">
              {analytics.routePerformance.length === 0 ? (
                <p className="text-sm text-transit-on-surface-variant">No trips this month yet</p>
              ) : (
                analytics.routePerformance.map((item, index) => (
                  <div key={item.route}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-transit-on-surface">{item.route}</span>
                      <span className={`text-transit-on-surface-variant ${adminMonoClass}`}>
                        {item.percentage}% completed · {item.trips} trips
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-transit-surface-high">
                      <motion.div
                        className="h-3 rounded-full bg-gradient-to-r from-transit-primary to-emerald-500/80"
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </AdminCard>
        </motion.div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {secondaryStats.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
          >
            <AdminCard className="h-full">
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.iconWrapClass}`}>
                  <item.icon className={`h-6 w-6 ${item.iconClass}`} />
                </div>
                <div>
                  <div className={`text-2xl font-semibold tracking-tight ${adminMonoClass}`}>
                    {item.value}
                  </div>
                  <div className="text-sm text-transit-on-surface-variant">{item.label}</div>
                </div>
              </div>
              <div className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                {item.note}
              </div>
            </AdminCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <AdminCard rim className="p-8">
          <h2 className="mb-4 flex items-center gap-3 text-2xl font-semibold tracking-tight">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300">
              <FileText className="h-5 w-5" />
            </span>
            Generate Reports
          </h2>
          <p className="mb-6 text-sm text-transit-on-surface-variant">
            Report export is not available yet (coming soon)
          </p>
          <div className="flex flex-wrap gap-4">
            <Button type="button" variant="outline" disabled title="Coming soon">
              Daily Report
            </Button>
            <Button type="button" variant="outline" disabled title="Coming soon">
              Weekly Report
            </Button>
            <Button type="button" variant="outline" disabled title="Coming soon">
              Monthly Report
            </Button>
            <Button type="button" disabled title="Coming soon">
              Custom Report
            </Button>
          </div>
        </AdminCard>
      </motion.div>
    </div>
  );
}
