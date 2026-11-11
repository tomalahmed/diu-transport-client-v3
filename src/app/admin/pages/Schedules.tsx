import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, Calendar, Plus, Edit2, Trash2, Bus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';

interface ScheduleData {
  id: string;
  route: string;
  routeId: string;
  dayType: 'weekday' | 'weekend';
  startTime: string;
  endTime: string;
  frequency: string;
  totalTrips: number;
  busesRequired: number;
}

interface RouteOption {
  routeId: string;
  name: string;
}

const emptyForm = {
  routeId: '',
  route: '',
  dayType: 'weekday' as ScheduleData['dayType'],
  startTime: '7:00 AM',
  endTime: '9:00 PM',
  frequency: '20 mins',
  totalTrips: 0,
  busesRequired: 1,
};

export function Schedules() {
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [activeTab, setActiveTab] = useState<'weekday' | 'weekend'>('weekday');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleData | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadSchedules = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<ScheduleData[]>('/schedule-blocks', true);
      setSchedules(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedules');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedules();
    apiGet<Array<{ routeId: string; name: string }>>('/routes')
      .then((data) => setRoutes(data.map((r) => ({ routeId: r.routeId, name: r.name }))))
      .catch(() => {});
  }, [loadSchedules]);

  const filteredSchedules = schedules.filter((s) => s.dayType === activeTab);

  const openAdd = () => {
    setEditingSchedule(null);
    setForm({ ...emptyForm, dayType: activeTab });
    setShowModal(true);
  };

  const openEdit = (schedule: ScheduleData) => {
    setEditingSchedule(schedule);
    setForm({
      routeId: schedule.routeId,
      route: schedule.route,
      dayType: schedule.dayType,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      frequency: schedule.frequency,
      totalTrips: schedule.totalTrips,
      busesRequired: schedule.busesRequired,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSchedule(null);
    setForm(emptyForm);
  };

  const handleRouteChange = (routeId: string) => {
    const route = routes.find((r) => r.routeId === routeId);
    setForm((prev) => ({
      ...prev,
      routeId,
      route: route?.name || routeId,
    }));
  };

  const handleSubmit = async () => {
    if (!form.routeId || !form.startTime || !form.endTime) {
      toast.error('Route and times are required');
      return;
    }

    const payload = {
      route: form.route,
      routeId: form.routeId,
      dayType: form.dayType,
      startTime: form.startTime,
      endTime: form.endTime,
      frequency: form.frequency,
      totalTrips: Number(form.totalTrips),
      busesRequired: Number(form.busesRequired),
    };

    try {
      setSaving(true);
      if (editingSchedule) {
        await apiPut(`/schedule-blocks/${editingSchedule.id}`, payload, true);
        toast.success('Schedule updated');
      } else {
        await apiPost('/schedule-blocks', payload, true);
        toast.success('Schedule added');
      }
      closeModal();
      await loadSchedules();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save schedule');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;

    try {
      await apiDelete(`/schedule-blocks/${id}`, true);
      toast.success('Schedule deleted');
      await loadSchedules();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete schedule');
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl">Schedule Management</h1>
          <p className="text-gray-600">Manage bus schedules and timings</p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Schedule
        </Button>
      </div>

      {loading && <p className="text-gray-600">Loading schedules...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 text-2xl">{schedules.length}</div>
              <div className="text-sm text-gray-600">Total Schedules</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-2 text-2xl">{schedules.filter((s) => s.dayType === 'weekday').length}</div>
              <div className="text-sm text-gray-600">Weekday Schedules</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="mb-2 text-2xl">{schedules.filter((s) => s.dayType === 'weekend').length}</div>
              <div className="text-sm text-gray-600">Weekend Schedules</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="mb-2 text-2xl">{schedules.reduce((acc, s) => acc + s.totalTrips, 0)}</div>
              <div className="text-sm text-gray-600">Daily Trips</div>
            </motion.div>
          </div>

          <div className="mb-6 flex gap-4">
            <button
              onClick={() => setActiveTab('weekday')}
              className={`rounded-lg px-6 py-3 transition-all ${
                activeTab === 'weekday'
                  ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>Weekdays</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('weekend')}
              className={`rounded-lg px-6 py-3 transition-all ${
                activeTab === 'weekend'
                  ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>Weekends</span>
              </div>
            </button>
          </div>

          <motion.div className="overflow-hidden rounded-xl bg-white shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Route</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Start Time</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">End Time</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Frequency</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Total Trips</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Buses Required</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredSchedules.map((schedule, index) => (
                    <motion.tr
                      key={schedule.id}
                      className="transition-colors hover:bg-gray-50"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Bus className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">{schedule.route}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-green-600" />
                          <span className="text-sm">{schedule.startTime}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-orange-600" />
                          <span className="text-sm">{schedule.endTime}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
                          Every {schedule.frequency}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{schedule.totalTrips}</td>
                      <td className="px-6 py-4 text-sm">{schedule.busesRequired}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(schedule)} className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(schedule.id)} className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="border-b p-6">
              <h2 className="text-2xl">{editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}</h2>
            </div>
            <div className="space-y-4 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Route</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.routeId}
                    onChange={(e) => handleRouteChange(e.target.value)}
                  >
                    <option value="">Select route</option>
                    {routes.map((route) => (
                      <option key={route.routeId} value={route.routeId}>
                        {route.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm">Day Type</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.dayType}
                    onChange={(e) => setForm({ ...form, dayType: e.target.value as ScheduleData['dayType'] })}
                  >
                    <option value="weekday">Weekday</option>
                    <option value="weekend">Weekend</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Start Time</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="7:00 AM"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">End Time</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="9:00 PM"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm">Frequency</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="20 mins"
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Total Trips</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.totalTrips}
                    onChange={(e) => setForm({ ...form, totalTrips: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Buses Required</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.busesRequired}
                    onChange={(e) => setForm({ ...form, busesRequired: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t p-6">
              <Button onClick={closeModal} className="bg-gray-200 text-gray-800 hover:bg-gray-300">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                {saving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Add Schedule'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
