import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, Edit2, MapPin, Navigation, Plus, Route, Ruler, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminStat } from '../components/AdminStat';
import {
  adminFieldClass,
  adminIconActionClass,
  adminIconDangerClass,
  adminLabelClass,
  adminModalFooterClass,
  adminModalHeaderClass,
  adminModalOverlayClass,
  adminModalPanelClass,
  adminMonoClass,
} from '../ui';

interface RouteData {
  id: number;
  name: string;
  stops: string[];
  duration: string;
  frequency: string;
  frequencyShort?: string;
  activeBuses: number;
  totalBuses: number;
  distance: string;
}

const emptyForm = {
  name: '',
  stopsText: '',
  duration: '',
  frequencyShort: '20 mins',
  distance: '',
  activeBuses: 0,
  totalBuses: 0,
};

export function RouteManagement() {
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteData | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadRoutes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<RouteData[]>('/routes');
      setRoutes(
        data.map((route) => ({
          ...route,
          frequency: route.frequencyShort || route.frequency,
        })),
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load routes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes]);

  const openAdd = () => {
    setEditingRoute(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (route: RouteData) => {
    setEditingRoute(route);
    setForm({
      name: route.name,
      stopsText: route.stops.join(', '),
      duration: route.duration,
      frequencyShort: route.frequencyShort || route.frequency,
      distance: route.distance,
      activeBuses: route.activeBuses,
      totalBuses: route.totalBuses,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRoute(null);
    setForm(emptyForm);
  };

  const handleSubmit = async () => {
    const stops = form.stopsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!form.name || !stops.length || !form.duration) {
      toast.error('Name, stops, and duration are required');
      return;
    }

    const payload = {
      name: form.name,
      stops,
      duration: form.duration,
      frequencyShort: form.frequencyShort,
      frequency: `Every ${form.frequencyShort}`,
      distance: form.distance || '20 km',
      activeBuses: Number(form.activeBuses),
      totalBuses: Number(form.totalBuses),
    };

    try {
      setSaving(true);
      if (editingRoute) {
        await apiPut(`/routes/${editingRoute.id}`, payload, true);
        toast.success('Route updated');
      } else {
        await apiPost('/routes', payload, true);
        toast.success('Route created');
      }
      closeModal();
      await loadRoutes();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save route');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this route?')) return;

    try {
      await apiDelete(`/routes/${id}`, true);
      toast.success('Route deleted');
      await loadRoutes();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete route');
    }
  };

  const statTiles = [
    {
      label: 'Total Routes',
      value: routes.length,
      icon: Route,
      tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Active Buses',
      value: routes.reduce((acc, route) => acc + route.activeBuses, 0),
      icon: Bus,
      tint: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Total Stops',
      value: routes.reduce((acc, route) => acc + route.stops.length, 0),
      icon: MapPin,
      tint: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Total Coverage',
      value: `${routes.reduce((acc, route) => acc + parseInt(route.distance, 10), 0)} km`,
      icon: Ruler,
      tint: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    },
  ];

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="NETWORK"
        title="Route Management"
        description="Manage routes, stops, and bus assignments"
        actions={
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Route
          </Button>
        }
      />

      {loading && <LoadingScreen variant="section" label="Loading routes…" />}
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

          <div className="space-y-6">
            {routes.map((route, index) => (
              <motion.div
                key={route.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <AdminCard rim>
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                          <Route className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold tracking-tight">{route.name}</h3>
                          <p className={`text-sm text-transit-on-surface-variant ${adminMonoClass}`}>
                            {route.distance} • {route.duration}
                          </p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex items-start gap-2">
                          <Navigation className="mt-1 h-4 w-4 flex-shrink-0 text-emerald-600 dark:text-emerald-300" />
                          <div className="flex flex-wrap gap-2">
                            {route.stops.map((stop, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span className="text-sm text-transit-on-surface">{stop}</span>
                                {idx < route.stops.length - 1 && (
                                  <span className="text-transit-on-surface-variant">→</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-6 text-sm text-transit-on-surface-variant">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-transit-primary" />
                          <span>{route.stops.length} stops</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span>
                            Frequency:{' '}
                            {route.frequency?.toLowerCase().startsWith('every')
                              ? route.frequency
                              : `Every ${route.frequencyShort || route.frequency}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span>
                            Buses: {route.activeBuses} active / {route.totalBuses} total
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ml-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(route)}
                        className={adminIconActionClass}
                        aria-label={`Edit ${route.name}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(route.id)}
                        className={adminIconDangerClass}
                        aria-label={`Delete ${route.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-transit-outline-variant/30 pt-4">
                    <div className="mb-2 flex justify-between text-sm text-transit-on-surface-variant">
                      <span>Bus Availability</span>
                      <span className={adminMonoClass}>
                        {route.activeBuses} / {route.totalBuses} buses active
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-transit-surface-low">
                      <div
                        className="h-2 rounded-full bg-transit-primary"
                        style={{
                          width: `${route.totalBuses ? (route.activeBuses / route.totalBuses) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </AdminCard>
              </motion.div>
            ))}
          </div>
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
                {editingRoute ? 'Edit Route' : 'Add Route'}
              </h2>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className={adminLabelClass}>Route Name</label>
                <input
                  type="text"
                  className={adminFieldClass}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className={adminLabelClass}>Stops (comma-separated)</label>
                <textarea
                  className={adminFieldClass}
                  rows={3}
                  value={form.stopsText}
                  onChange={(e) => setForm({ ...form, stopsText: e.target.value })}
                  placeholder="Ashulia, Gabtoli, Kalyanpur, Dhanmondi"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Duration</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="45 mins"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Frequency</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="20 mins"
                    value={form.frequencyShort}
                    onChange={(e) => setForm({ ...form, frequencyShort: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Distance</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="25 km"
                    value={form.distance}
                    onChange={(e) => setForm({ ...form, distance: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Active Buses</label>
                  <input
                    type="number"
                    className={adminFieldClass}
                    value={form.activeBuses}
                    onChange={(e) => setForm({ ...form, activeBuses: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Total Buses</label>
                  <input
                    type="number"
                    className={adminFieldClass}
                    value={form.totalBuses}
                    onChange={(e) => setForm({ ...form, totalBuses: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <div className={adminModalFooterClass}>
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingRoute ? 'Update Route' : 'Add Route'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
