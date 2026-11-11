import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Route, MapPin, Navigation, Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';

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

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl">Route Management</h1>
          <p className="text-gray-600">Manage routes, stops, and bus assignments</p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Route
        </Button>
      </div>

      {loading && <p className="text-gray-600">Loading routes...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 text-2xl">{routes.length}</div>
              <div className="text-sm text-gray-600">Total Routes</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-2 text-2xl">{routes.reduce((acc, route) => acc + route.activeBuses, 0)}</div>
              <div className="text-sm text-gray-600">Active Buses</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="mb-2 text-2xl">{routes.reduce((acc, route) => acc + route.stops.length, 0)}</div>
              <div className="text-sm text-gray-600">Total Stops</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="mb-2 text-2xl">
                {routes.reduce((acc, route) => acc + parseInt(route.distance, 10), 0)} km
              </div>
              <div className="text-sm text-gray-600">Total Coverage</div>
            </motion.div>
          </div>

          <div className="space-y-6">
            {routes.map((route, index) => (
              <motion.div
                key={route.id}
                className="rounded-xl bg-white p-6 shadow-md"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                        <Route className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-xl">{route.name}</h3>
                        <p className="text-sm text-gray-600">
                          {route.distance} • {route.duration}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-start gap-2">
                        <Navigation className="mt-1 h-4 w-4 flex-shrink-0 text-green-600" />
                        <div className="flex flex-wrap gap-2">
                          {route.stops.map((stop, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-sm text-gray-700">{stop}</span>
                              {idx < route.stops.length - 1 && <span className="text-gray-400">→</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-purple-600" />
                        <span className="text-gray-600">{route.stops.length} stops</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">Frequency: Every {route.frequency}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">
                          Buses: {route.activeBuses} active / {route.totalBuses} total
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ml-4 flex gap-2">
                    <button onClick={() => openEdit(route)} className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(route.id)} className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 border-t pt-4">
                  <div className="mb-2 flex justify-between text-sm text-gray-600">
                    <span>Bus Availability</span>
                    <span>
                      {route.activeBuses} / {route.totalBuses} buses active
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-green-600"
                      style={{ width: `${route.totalBuses ? (route.activeBuses / route.totalBuses) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="border-b p-6">
              <h2 className="text-2xl">{editingRoute ? 'Edit Route' : 'Add Route'}</h2>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm">Route Name</label>
                <input
                  type="text"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm">Stops (comma-separated)</label>
                <textarea
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  rows={3}
                  value={form.stopsText}
                  onChange={(e) => setForm({ ...form, stopsText: e.target.value })}
                  placeholder="Ashulia, Gabtoli, Kalyanpur, Dhanmondi"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Duration</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="45 mins"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Frequency</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="20 mins"
                    value={form.frequencyShort}
                    onChange={(e) => setForm({ ...form, frequencyShort: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Distance</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="25 km"
                    value={form.distance}
                    onChange={(e) => setForm({ ...form, distance: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Active Buses</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.activeBuses}
                    onChange={(e) => setForm({ ...form, activeBuses: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Total Buses</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.totalBuses}
                    onChange={(e) => setForm({ ...form, totalBuses: Number(e.target.value) })}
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
                {saving ? 'Saving...' : editingRoute ? 'Update Route' : 'Add Route'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
