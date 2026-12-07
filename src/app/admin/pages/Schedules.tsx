import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, Calendar, CalendarDays, Clock, Edit2, Plus, Repeat, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { cn } from '../../components/ui/utils';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminStat } from '../components/AdminStat';
import {
  adminBadgeBaseClass,
  adminFieldClass,
  adminIconActionClass,
  adminIconDangerClass,
  adminLabelClass,
  adminModalFooterClass,
  adminModalHeaderClass,
  adminModalOverlayClass,
  adminModalPanelClass,
  adminMonoClass,
  adminStatusChipClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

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

  const statTiles = [
    {
      label: 'Total Schedules',
      value: schedules.length,
      icon: Calendar,
      tint: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Weekday Schedules',
      value: schedules.filter((s) => s.dayType === 'weekday').length,
      icon: CalendarDays,
      tint: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Weekend Schedules',
      value: schedules.filter((s) => s.dayType === 'weekend').length,
      icon: Clock,
      tint: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    },
    {
      label: 'Daily Trips',
      value: schedules.reduce((acc, s) => acc + s.totalTrips, 0),
      icon: Repeat,
      tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
  ];

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="TIMETABLE"
        title="Schedule Management"
        description="Manage bus schedules and timings"
        actions={
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Schedule
          </Button>
        }
      />

      {loading && <LoadingScreen variant="section" label="Loading schedules…" />}
      {error && <p className="font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            {statTiles.map((tile, index) => (
              <motion.div
                key={tile.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <AdminStat label={tile.label} value={tile.value} icon={tile.icon} tint={tile.tint} />
              </motion.div>
            ))}
          </div>

          <div className="mb-6 flex flex-wrap gap-3">
            {(['weekday', 'weekend'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'rounded-lg border px-6 py-3 transition-all',
                  activeTab === tab
                    ? 'border-transit-primary/50 bg-transit-primary text-transit-on-primary'
                    : 'border-transit-outline-variant/40 bg-transit-surface text-transit-on-surface hover:bg-transit-surface-high/60',
                )}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span>{tab === 'weekday' ? 'Weekdays' : 'Weekends'}</span>
                </div>
              </button>
            ))}
          </div>

          <motion.div
            className={adminTableWrapClass}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <table className={adminTableClass}>
              <thead className={adminTableHeadClass}>
                <tr>
                  <th className={adminTableHeadCellClass}>Route</th>
                  <th className={adminTableHeadCellClass}>Start Time</th>
                  <th className={adminTableHeadCellClass}>End Time</th>
                  <th className={adminTableHeadCellClass}>Frequency</th>
                  <th className={adminTableHeadCellClass}>Total Trips</th>
                  <th className={adminTableHeadCellClass}>Buses Required</th>
                  <th className={adminTableHeadCellClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSchedules.map((schedule, index) => (
                  <motion.tr
                    key={schedule.id}
                    className={adminTableRowClass}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <td className={adminTableCellClass}>
                      <div className="flex items-center gap-2">
                        <Bus className="h-4 w-4 text-transit-primary" />
                        <span>{schedule.route}</span>
                      </div>
                    </td>
                    <td className={adminTableCellClass}>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
                        <span className={adminMonoClass}>{schedule.startTime}</span>
                      </div>
                    </td>
                    <td className={adminTableCellClass}>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                        <span className={adminMonoClass}>{schedule.endTime}</span>
                      </div>
                    </td>
                    <td className={adminTableCellClass}>
                      <span className={`${adminBadgeBaseClass} ${adminStatusChipClass.info}`}>
                        Every {schedule.frequency}
                      </span>
                    </td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{schedule.totalTrips}</td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{schedule.busesRequired}</td>
                    <td className={adminTableCellClass}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(schedule)}
                          className={adminIconActionClass}
                          aria-label={`Edit ${schedule.route}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(schedule.id)}
                          className={adminIconDangerClass}
                          aria-label={`Delete ${schedule.route}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </>
      )}

      {showModal && (
        <div className={adminModalOverlayClass}>
          <motion.div
            className={adminModalPanelClass}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className={adminModalHeaderClass}>
              <h2 className="text-2xl font-semibold tracking-tight">
                {editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}
              </h2>
            </div>
            <div className="space-y-4 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Route</label>
                  <select
                    className={adminFieldClass}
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
                  <label className={adminLabelClass}>Day Type</label>
                  <select
                    className={adminFieldClass}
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
                  <label className={adminLabelClass}>Start Time</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="7:00 AM"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>End Time</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="9:00 PM"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className={adminLabelClass}>Frequency</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="20 mins"
                    value={form.frequency}
                    onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Total Trips</label>
                  <input
                    type="number"
                    className={adminFieldClass}
                    value={form.totalTrips}
                    onChange={(e) => setForm({ ...form, totalTrips: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Buses Required</label>
                  <input
                    type="number"
                    className={adminFieldClass}
                    value={form.busesRequired}
                    onChange={(e) => setForm({ ...form, busesRequired: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <div className={adminModalFooterClass}>
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Add Schedule'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
