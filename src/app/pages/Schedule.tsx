import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Bus, MapPin } from 'lucide-react';
import { apiGet } from '../lib/api';
import type { ScheduleItem } from '../lib/types';

export function Schedule() {
  const [activeTab, setActiveTab] = useState<'weekday' | 'weekend'>('weekday');
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSchedules() {
      try {
        setLoading(true);
        const data = await apiGet<ScheduleItem[]>(`/schedules?dayType=${activeTab}`);

        if (isMounted) {
          setSchedules(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load schedules');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSchedules();

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  return (
    <div className="min-h-screen py-16">
      <div className="container-page">
        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-slate-900 md:text-5xl">Bus Schedule</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Plan your journey with our comprehensive bus schedules
          </p>
        </motion.div>

        <motion.div
          className="mb-8 flex justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
        >
          <button
            onClick={() => setActiveTab('weekday')}
            className={`rounded-lg px-8 py-3 transition-all ${
              activeTab === 'weekday'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>Weekdays</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('weekend')}
            className={`rounded-lg px-8 py-3 transition-all ${
              activeTab === 'weekend'
                ? 'bg-blue-700 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>Weekends</span>
            </div>
          </button>
        </motion.div>

        <motion.div
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
        >
          {loading && <p className="p-6 text-center text-slate-600">Loading schedules...</p>}
          {error && <p className="p-6 text-center text-red-600">{error}</p>}

          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Route</th>
                    <th className="px-6 py-4 text-left">Departure Time</th>
                    <th className="px-6 py-4 text-left">From</th>
                    <th className="px-6 py-4 text-left">To</th>
                    <th className="px-6 py-4 text-left">Frequency</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule, index) => (
                    <motion.tr
                      key={`${schedule.route}-${schedule.departure}-${index}`}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Bus className="h-5 w-5 text-blue-600" />
                          <span className="text-slate-800">{schedule.route}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-emerald-600" />
                          <span className="text-slate-700">{schedule.departure}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-indigo-600" />
                          <span className="text-slate-700">{schedule.from}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-600" />
                          <span className="text-slate-700">{schedule.to}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                          {schedule.frequency}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <motion.div
            className="rounded-xl border border-slate-200 bg-white p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.2 }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <Clock className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mb-2 text-lg text-slate-900">Operating Hours</h3>
            <p className="text-sm text-slate-600">
              Weekdays: 7:00 AM - 9:00 PM
              <br />
              Weekends: 8:00 AM - 8:00 PM
            </p>
          </motion.div>

          <motion.div
            className="rounded-xl border border-slate-200 bg-white p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.3 }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
              <Bus className="h-6 w-6 text-emerald-600" />
            </div>
            <h3 className="mb-2 text-lg text-slate-900">Peak Hours</h3>
            <p className="text-sm text-slate-600">
              Morning: 7:00 AM - 9:30 AM
              <br />
              Evening: 4:30 PM - 7:00 PM
            </p>
          </motion.div>

          <motion.div
            className="rounded-xl border border-slate-200 bg-white p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.4 }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-violet-100">
              <Calendar className="h-6 w-6 text-violet-600" />
            </div>
            <h3 className="mb-2 text-lg text-slate-900">Holidays</h3>
            <p className="text-sm text-slate-600">
              Limited service on public holidays.
              <br />
              Check announcements for details.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
