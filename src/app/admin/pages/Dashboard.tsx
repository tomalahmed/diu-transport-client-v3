import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, Users, Route, TrendingUp, Clock, MapPin, AlertCircle } from 'lucide-react';
import { apiGet } from '../../lib/api';
import type { DashboardStats } from '../../lib/types';

const statMeta = [
  {
    key: 'totalBuses' as const,
    label: 'Total Buses',
    icon: Bus,
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    changeKey: 'totalBuses' as const,
  },
  {
    key: 'activeRoutes' as const,
    label: 'Active Routes',
    icon: Route,
    color: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
    changeKey: 'activeRoutes' as const,
  },
  {
    key: 'dailyPassengers' as const,
    label: 'Daily Passengers',
    icon: Users,
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    changeKey: 'dailyPassengers' as const,
  },
  {
    key: 'busesOnline' as const,
    label: 'Buses Online',
    icon: MapPin,
    color: 'from-orange-500 to-orange-600',
    bgColor: 'bg-orange-50',
    changeKey: 'busesOnline' as const,
  },
];

function formatNumber(value: number) {
  return value.toLocaleString();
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
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8">
        <p className="text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8">
        <p className="text-red-600">{error || 'Dashboard data unavailable'}</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome to DIU Transport Admin Panel</p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statMeta.map((item, index) => (
          <motion.div
            key={item.label}
            className="rounded-xl bg-white p-6 shadow-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="mb-4 flex items-start justify-between">
              <div className={`rounded-lg p-3 ${item.bgColor}`}>
                <item.icon
                  className={`h-6 w-6 bg-gradient-to-br ${item.color} bg-clip-text text-transparent`}
                />
              </div>
            </div>
            <div className="mb-1 text-3xl">{formatNumber(stats[item.key])}</div>
            <div className="mb-2 text-sm text-gray-600">{item.label}</div>
            <div className="text-xs text-gray-500">{stats.changes[item.changeKey]}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          className="rounded-xl bg-white p-6 shadow-md"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="mb-4 flex items-center gap-2 text-xl">
            <Bus className="h-5 w-5 text-blue-600" />
            Active Buses
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="px-2 py-3 text-left text-sm text-gray-600">Bus ID</th>
                  <th className="px-2 py-3 text-left text-sm text-gray-600">Route</th>
                  <th className="px-2 py-3 text-left text-sm text-gray-600">Status</th>
                  <th className="px-2 py-3 text-left text-sm text-gray-600">Occupancy</th>
                </tr>
              </thead>
              <tbody>
                {stats.activeBuses.map((bus, index) => (
                  <motion.tr
                    key={bus.id}
                    className="border-b transition-colors hover:bg-gray-50"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <td className="px-2 py-3 text-sm">{bus.id}</td>
                    <td className="px-2 py-3 text-sm">{bus.route}</td>
                    <td className="px-2 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-1 text-xs ${
                          bus.status === 'On Time'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-full max-w-[80px] rounded-full bg-gray-200">
                          <div
                            className="h-2 rounded-full bg-blue-600"
                            style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">
                          {bus.passengers}/{bus.capacity}
                        </span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          className="rounded-xl bg-white p-6 shadow-md"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="mb-4 flex items-center gap-2 text-xl">
            <Clock className="h-5 w-5 text-green-600" />
            Recent Activities
          </h2>
          <div className="space-y-4">
            {stats.recentActivities.map((activity, index) => (
              <motion.div
                key={activity.id}
                className="flex items-start gap-3 border-b pb-4 last:border-0"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <div
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                    activity.type === 'success'
                      ? 'bg-green-100'
                      : activity.type === 'warning'
                        ? 'bg-yellow-100'
                        : 'bg-blue-100'
                  }`}
                >
                  <AlertCircle
                    className={`h-4 w-4 ${
                      activity.type === 'success'
                        ? 'text-green-600'
                        : activity.type === 'warning'
                          ? 'text-yellow-600'
                          : 'text-blue-600'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-800">{activity.message}</p>
                  <p className="mt-1 text-xs text-gray-500">{activity.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        className="mt-8 grid gap-6 md:grid-cols-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white shadow-lg">
          <TrendingUp className="mb-3 h-8 w-8" />
          <div className="mb-1 text-2xl">{stats.quickStats.onTimePerformance}</div>
          <div className="text-sm text-blue-100">On-Time Performance</div>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-green-500 to-green-600 p-6 text-white shadow-lg">
          <Users className="mb-3 h-8 w-8" />
          <div className="mb-1 text-2xl">{stats.quickStats.totalTrips}</div>
          <div className="text-sm text-green-100">Total Trips This Month</div>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-white shadow-lg">
          <Clock className="mb-3 h-8 w-8" />
          <div className="mb-1 text-2xl">{stats.quickStats.averageWaitTime}</div>
          <div className="text-sm text-purple-100">Average Wait Time</div>
        </div>
      </motion.div>
    </div>
  );
}
