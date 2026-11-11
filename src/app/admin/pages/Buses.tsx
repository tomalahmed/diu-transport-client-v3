import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, Plus, Edit2, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPost, apiPut } from '../../lib/api';

interface BusData {
  id: string;
  model: string;
  capacity: number;
  status: 'active' | 'maintenance' | 'offline' | 'delayed';
  assignedRoute: string;
  assignedRouteId?: string;
  registrationNumber: string;
  lastMaintenance: string;
}

interface RouteOption {
  routeId: string;
  name: string;
}

const emptyForm = {
  busId: '',
  model: '',
  capacity: 50,
  status: 'active' as BusData['status'],
  assignedRouteId: '',
  assignedRoute: '',
  registrationNumber: '',
  lastMaintenance: new Date().toISOString().split('T')[0],
};

export function Buses() {
  const [buses, setBuses] = useState<BusData[]>([]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBus, setEditingBus] = useState<BusData | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadBuses = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<BusData[]>('/buses');
      setBuses(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load buses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBuses();
    apiGet<Array<{ routeId: string; name: string }>>('/routes')
      .then((data) => setRoutes(data.map((r) => ({ routeId: r.routeId, name: r.name }))))
      .catch(() => {});
  }, [loadBuses]);

  const openAdd = () => {
    setEditingBus(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (bus: BusData) => {
    setEditingBus(bus);
    setForm({
      busId: bus.id,
      model: bus.model,
      capacity: bus.capacity,
      status: bus.status,
      assignedRouteId: bus.assignedRouteId || '',
      assignedRoute: bus.assignedRoute,
      registrationNumber: bus.registrationNumber,
      lastMaintenance: bus.lastMaintenance,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBus(null);
    setForm(emptyForm);
  };

  const handleRouteChange = (routeId: string) => {
    const route = routes.find((r) => r.routeId === routeId);
    setForm((prev) => ({
      ...prev,
      assignedRouteId: routeId,
      assignedRoute: route?.name || routeId,
    }));
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      if (editingBus) {
        await apiPut(
          `/buses/${editingBus.id}`,
          {
            model: form.model,
            capacity: Number(form.capacity),
            status: form.status,
            assignedRouteId: form.assignedRouteId,
            assignedRoute: form.assignedRoute,
            registrationNumber: form.registrationNumber,
            lastMaintenance: form.lastMaintenance,
          },
          true,
        );
        toast.success('Bus updated');
      } else {
        await apiPost(
          '/buses',
          {
            busId: form.busId,
            model: form.model,
            capacity: Number(form.capacity),
            status: form.status,
            assignedRouteId: form.assignedRouteId,
            assignedRoute: form.assignedRoute,
            registrationNumber: form.registrationNumber,
            lastMaintenance: form.lastMaintenance,
          },
          true,
        );
        toast.success('Bus added');
      }
      closeModal();
      await loadBuses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save bus');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (busId: string) => {
    if (!confirm('Are you sure you want to delete this bus?')) return;

    try {
      await apiDelete(`/buses/${busId}`, true);
      toast.success('Bus deleted');
      await loadBuses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete bus');
    }
  };

  const filteredBuses = buses.filter(
    (bus) =>
      bus.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700';
      case 'delayed':
        return 'bg-amber-100 text-amber-700';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-700';
      case 'offline':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-3xl">Bus Management</h1>
          <p className="text-gray-600">Manage fleet buses and assignments</p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Bus
        </Button>
      </div>

      {loading && <p className="text-gray-600">Loading buses...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 text-2xl">{buses.length}</div>
              <div className="text-sm text-gray-600">Total Buses</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-2 text-2xl text-green-600">{buses.filter((b) => b.status === 'active').length}</div>
              <div className="text-sm text-gray-600">Active</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="mb-2 text-2xl text-yellow-600">{buses.filter((b) => b.status === 'maintenance').length}</div>
              <div className="text-sm text-gray-600">In Maintenance</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="mb-2 text-2xl text-red-600">{buses.filter((b) => ['offline', 'delayed'].includes(b.status)).length}</div>
              <div className="text-sm text-gray-600">Offline / Delayed</div>
            </motion.div>
          </div>

          <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by Bus ID, Model or Registration..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-600"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          <motion.div className="overflow-hidden rounded-xl bg-white shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Bus ID</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Model</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Registration</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Capacity</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Route</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Last Maintenance</th>
                    <th className="px-6 py-4 text-left text-sm text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredBuses.map((bus, index) => (
                    <motion.tr
                      key={bus.id}
                      className="transition-colors hover:bg-gray-50"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Bus className="h-4 w-4 text-blue-600" />
                          <span className="text-sm">{bus.id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">{bus.model}</td>
                      <td className="px-6 py-4 text-sm">{bus.registrationNumber}</td>
                      <td className="px-6 py-4 text-sm">{bus.capacity} seats</td>
                      <td className="px-6 py-4 text-sm">{bus.assignedRoute}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block rounded-full px-3 py-1 text-xs capitalize ${getStatusColor(bus.status)}`}>
                          {bus.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{bus.lastMaintenance}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(bus)} className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(bus.id)} className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50">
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
              <h2 className="text-2xl">{editingBus ? 'Edit Bus' : 'Add Bus'}</h2>
            </div>
            <div className="space-y-4 p-6">
              {!editingBus && (
                <div>
                  <label className="mb-2 block text-sm">Bus ID</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="BUS-007"
                    value={form.busId}
                    onChange={(e) => setForm({ ...form, busId: e.target.value })}
                  />
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm">Model</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Registration</label>
                  <input
                    type="text"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.registrationNumber}
                    onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Capacity</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm">Status</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as BusData['status'] })}
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="offline">Offline</option>
                    <option value="delayed">Delayed</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm">Assigned Route</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.assignedRouteId}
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
                  <label className="mb-2 block text-sm">Last Maintenance</label>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={form.lastMaintenance}
                    onChange={(e) => setForm({ ...form, lastMaintenance: e.target.value })}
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
                {saving ? 'Saving...' : editingBus ? 'Update Bus' : 'Add Bus'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
