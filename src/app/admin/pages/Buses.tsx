import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Bus, CircleAlert, CircleCheck, Edit2, Plus, Search, Trash2, Wrench } from 'lucide-react';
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

function busStatusChipClass(status: string) {
  switch (status) {
    case 'active':
      return adminStatusChipClass.success;
    case 'delayed':
    case 'maintenance':
      return adminStatusChipClass.warning;
    case 'offline':
      return adminStatusChipClass.danger;
    default:
      return adminStatusChipClass.neutral;
  }
}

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
    if (!editingBus && !form.busId.trim()) {
      toast.error('Bus ID is required');
      return;
    }
    if (!form.model.trim()) {
      toast.error('Bus model is required');
      return;
    }
    if (!form.assignedRouteId.trim()) {
      toast.error('Select an assigned route before saving');
      return;
    }
    if (!Number(form.capacity) || Number(form.capacity) < 1) {
      toast.error('Capacity must be at least 1');
      return;
    }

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

  const statTiles = [
    {
      label: 'Total Buses',
      value: buses.length,
      icon: Bus,
      tint: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    {
      label: 'Active',
      value: buses.filter((b) => b.status === 'active').length,
      icon: CircleCheck,
      tint: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      valueClass: 'text-emerald-600 dark:text-emerald-300',
    },
    {
      label: 'In Maintenance',
      value: buses.filter((b) => b.status === 'maintenance').length,
      icon: Wrench,
      tint: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
      valueClass: 'text-amber-600 dark:text-amber-300',
    },
    {
      label: 'Offline / Delayed',
      value: buses.filter((b) => ['offline', 'delayed'].includes(b.status)).length,
      icon: CircleAlert,
      tint: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
      valueClass: 'text-red-600 dark:text-red-300',
    },
  ];

  return (
    <div className="p-8 text-transit-on-surface">
      <AdminPageHeader
        eyebrow="FLEET"
        title="Bus Management"
        description="Manage fleet buses and assignments"
        actions={
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Bus
          </Button>
        }
      />

      {loading && <LoadingScreen variant="section" label="Loading buses…" />}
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
                <AdminStat
                  label={tile.label}
                  value={tile.value}
                  icon={tile.icon}
                  tint={tile.tint}
                  valueClass={tile.valueClass}
                />
              </motion.div>
            ))}
          </div>

          <AdminCard className="mb-8">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="text"
                placeholder="Search by Bus ID, Model or Registration..."
                className={cn(adminFieldClass, 'pr-4 pl-10')}
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </AdminCard>

          <motion.div
            className={adminTableWrapClass}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <table className={adminTableClass}>
              <thead className={adminTableHeadClass}>
                <tr>
                  <th className={adminTableHeadCellClass}>Bus ID</th>
                  <th className={adminTableHeadCellClass}>Model</th>
                  <th className={adminTableHeadCellClass}>Registration</th>
                  <th className={adminTableHeadCellClass}>Capacity</th>
                  <th className={adminTableHeadCellClass}>Route</th>
                  <th className={adminTableHeadCellClass}>Status</th>
                  <th className={adminTableHeadCellClass}>Last Maintenance</th>
                  <th className={adminTableHeadCellClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBuses.map((bus, index) => (
                  <motion.tr
                    key={bus.id}
                    className={adminTableRowClass}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <td className={adminTableCellClass}>
                      <div className="flex items-center gap-2">
                        <Bus className="h-4 w-4 text-transit-primary" />
                        <span className={adminMonoClass}>{bus.id}</span>
                      </div>
                    </td>
                    <td className={adminTableCellClass}>{bus.model}</td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{bus.registrationNumber}</td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{bus.capacity} seats</td>
                    <td className={adminTableCellClass}>{bus.assignedRoute}</td>
                    <td className={adminTableCellClass}>
                      <span className={`${adminBadgeBaseClass} capitalize ${busStatusChipClass(bus.status)}`}>
                        {bus.status}
                      </span>
                    </td>
                    <td className={`${adminTableCellClass} ${adminMonoClass}`}>{bus.lastMaintenance}</td>
                    <td className={adminTableCellClass}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(bus)}
                          className={adminIconActionClass}
                          aria-label={`Edit ${bus.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(bus.id)}
                          className={adminIconDangerClass}
                          aria-label={`Delete ${bus.id}`}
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
                {editingBus ? 'Edit Bus' : 'Add Bus'}
              </h2>
            </div>
            <div className="space-y-4 p-6">
              {!editingBus && (
                <div>
                  <label className={adminLabelClass}>Bus ID</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    placeholder="BUS-007"
                    value={form.busId}
                    onChange={(e) => setForm({ ...form, busId: e.target.value })}
                  />
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={adminLabelClass}>Model</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Registration</label>
                  <input
                    type="text"
                    className={adminFieldClass}
                    value={form.registrationNumber}
                    onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Capacity</label>
                  <input
                    type="number"
                    className={adminFieldClass}
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={adminLabelClass}>Status</label>
                  <select
                    className={adminFieldClass}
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
                  <label className={adminLabelClass}>Assigned Route</label>
                  <select
                    className={adminFieldClass}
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
                  <label className={adminLabelClass}>Last Maintenance</label>
                  <input
                    type="date"
                    className={adminFieldClass}
                    value={form.lastMaintenance}
                    onChange={(e) => setForm({ ...form, lastMaintenance: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className={adminModalFooterClass}>
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingBus ? 'Update Bus' : 'Add Bus'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
