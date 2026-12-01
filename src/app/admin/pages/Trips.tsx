import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarClock, Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '../../lib/api';
import {
  formatDeparture,
  formatDirection,
  formatTripStatus,
  todayIsoDate,
  tripStatusBadgeClass,
} from '../../lib/booking';
import type { TripDirection, TripStatus, TripSummary } from '../../lib/types';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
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
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

interface BusOption {
  id: string;
  assignedRoute?: string;
  assignedRouteId?: string;
}

interface RouteOption {
  routeId: string;
  name: string;
}

interface TripForm {
  busId: string;
  routeId: string;
  routeLabel: string;
  direction: TripDirection;
  departureAt: string;
  totalSeats: number;
  teacherSeatCount: number;
}

interface TripStatusResponse extends TripSummary {
  noShowResult?: {
    noShows: number;
    finesCreated: number;
  };
}

const STATUS_ACTIONS: Record<
  TripStatus,
  { next: TripStatus; label: string; className: string }[]
> = {
  scheduled: [
    {
      next: 'boarding',
      label: 'Board',
      className:
        'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25',
    },
    {
      next: 'cancelled',
      label: 'Cancel',
      className:
        'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25',
    },
  ],
  boarding: [
    {
      next: 'running',
      label: 'Depart',
      className:
        'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25',
    },
    {
      next: 'cancelled',
      label: 'Cancel',
      className:
        'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25',
    },
  ],
  running: [
    {
      next: 'completed',
      label: 'Complete',
      className:
        'bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-white/10 dark:text-transit-on-surface dark:hover:bg-white/15',
    },
  ],
  completed: [],
  cancelled: [],
};

function toDatetimeLocal(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultDepartureLocal() {
  const date = new Date(Date.now() + 2 * 60 * 60 * 1000);
  date.setMinutes(0, 0, 0);
  return toDatetimeLocal(date.toISOString());
}

const emptyForm = (): TripForm => ({
  busId: '',
  routeId: '',
  routeLabel: '',
  direction: 'outbound',
  departureAt: defaultDepartureLocal(),
  totalSeats: 40,
  teacherSeatCount: 6,
});

function validateForm(form: TripForm) {
  if (!form.busId || !form.routeId || !form.routeLabel.trim()) {
    return 'Bus and route are required';
  }
  if (form.direction !== 'outbound' && form.direction !== 'return') {
    return 'Direction must be outbound or return';
  }
  if (!form.departureAt || Number.isNaN(new Date(form.departureAt).getTime())) {
    return 'A valid departure time is required';
  }
  if (!Number.isFinite(form.totalSeats) || form.totalSeats < 1) {
    return 'Total seats must be at least 1';
  }
  if (!Number.isFinite(form.teacherSeatCount) || form.teacherSeatCount < 0) {
    return 'Teacher seat count cannot be negative';
  }
  if (form.teacherSeatCount > form.totalSeats) {
    return 'Teacher seats cannot exceed total seats';
  }
  return null;
}

function statusConfirmMessage(next: TripStatus) {
  if (next === 'boarding') return 'Start boarding for this trip?';
  if (next === 'running') {
    return 'Depart this trip? Anyone still Booked (not Mark Boarded) becomes a no-show. Students get an unpaid fine; teachers do not.';
  }
  if (next === 'completed') return 'Mark this trip completed?';
  if (next === 'cancelled') return 'Cancel this trip? New seat bookings will stop.';
  return 'Update this trip status?';
}

export function Trips() {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [buses, setBuses] = useState<BusOption[]>([]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [dateFilter, setDateFilter] = useState(todayIsoDate());
  const [statusFilter, setStatusFilter] = useState<'' | TripStatus>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripSummary | null>(null);
  const [form, setForm] = useState<TripForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (dateFilter) params.set('date', dateFilter);
    if (statusFilter) params.set('status', statusFilter);
    else params.set('includeCancelled', 'true');

    (async () => {
      try {
        setLoading(true);
        const data = await apiGet<TripSummary[]>(`/trips?${params.toString()}`, true);
        if (cancelled) return;
        setTrips(data);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load trips');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dateFilter, statusFilter, reloadToken]);

  useEffect(() => {
    apiGet<BusOption[]>('/buses')
      .then((data) => setBuses(data))
      .catch(() => toast.error('Failed to load buses'));
    apiGet<Array<{ routeId: string; name: string }>>('/routes')
      .then((data) => setRoutes(data.map((route) => ({ routeId: route.routeId, name: route.name }))))
      .catch(() => toast.error('Failed to load routes'));
  }, []);

  const openAdd = () => {
    setEditingTrip(null);
    setForm(emptyForm());
    setShowModal(true);
  };

  const openEdit = (trip: TripSummary) => {
    setEditingTrip(trip);
    setForm({
      busId: trip.busId,
      routeId: trip.routeId,
      routeLabel: trip.routeLabel,
      direction: trip.direction,
      departureAt: toDatetimeLocal(trip.departureAt),
      totalSeats: trip.totalSeats,
      teacherSeatCount: trip.teacherSeatCount,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTrip(null);
    setForm(emptyForm());
  };

  const handleBusChange = (busId: string) => {
    const bus = buses.find((item) => item.id === busId);
    setForm((prev) => {
      const next = { ...prev, busId };
      if (!prev.routeId && bus?.assignedRouteId) {
        const route = routes.find((item) => item.routeId === bus.assignedRouteId);
        next.routeId = bus.assignedRouteId;
        next.routeLabel = route?.name || bus.assignedRoute || bus.assignedRouteId;
      }
      return next;
    });
  };

  const handleRouteChange = (routeId: string) => {
    const route = routes.find((item) => item.routeId === routeId);
    setForm((prev) => ({
      ...prev,
      routeId,
      routeLabel: route?.name || routeId,
    }));
  };

  const handleSubmit = async () => {
    const validationError = validateForm(form);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const payload = {
      busId: form.busId,
      routeId: form.routeId,
      routeLabel: form.routeLabel.trim(),
      direction: form.direction,
      departureAt: new Date(form.departureAt).toISOString(),
      totalSeats: Number(form.totalSeats),
      teacherSeatCount: Number(form.teacherSeatCount),
    };

    try {
      setSaving(true);
      let savedDeparture = payload.departureAt;
      if (editingTrip) {
        const updated = await apiPut<{ departureAt?: string }>(`/trips/${editingTrip.id}`, payload, true);
        savedDeparture = updated.departureAt || payload.departureAt;
        toast.success('Trip updated');
      } else {
        const created = await apiPost<{ departureAt?: string }>('/trips', payload, true);
        savedDeparture = created.departureAt || payload.departureAt;
        toast.success('Trip created');
      }
      // Filter by Asia/Dhaka calendar day so trips don’t “vanish” after save on Render (UTC).
      const departureDate = new Date(savedDeparture).toLocaleDateString('en-CA', {
        timeZone: 'Asia/Dhaka',
      });
      closeModal();
      setDateFilter(departureDate);
      setStatusFilter('');
      setReloadToken((token) => token + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save trip');
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (trip: TripSummary, next: TripStatus) => {
    if (!confirm(statusConfirmMessage(next))) return;

    try {
      setPendingId(trip.id);
      const updated = await apiPatch<TripStatusResponse>(
        `/trips/${trip.id}/status`,
        { status: next },
        true,
      );
      if (next === 'running') {
        const noShows = updated.noShowResult?.noShows ?? 0;
        const finesCreated = updated.noShowResult?.finesCreated ?? 0;
        toast.success(
          `Trip departed — ${trip.busId} is now on Live Tracking. ${noShows} no-show${noShows === 1 ? '' : 's'}, ${finesCreated} student fine${finesCreated === 1 ? '' : 's'}.`,
        );
      } else {
        toast.success(`Trip is now ${formatTripStatus(next).toLowerCase()}`);
      }
      setReloadToken((token) => token + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update trip status');
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (trip: TripSummary) => {
    if (
      !confirm(
        'Delete this trip? If it already has bookings, it will be cancelled instead of removed.',
      )
    ) {
      return;
    }

    try {
      setPendingId(trip.id);
      const result = await apiDelete<{ message: string }>(`/trips/${trip.id}`, true);
      toast.success(result.message);
      setReloadToken((token) => token + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete trip');
    } finally {
      setPendingId(null);
    }
  };

  const busOptions =
    form.busId && !buses.some((bus) => bus.id === form.busId)
      ? [{ id: form.busId }, ...buses]
      : buses;
  const routeOptions =
    form.routeId && !routes.some((route) => route.routeId === form.routeId)
      ? [{ routeId: form.routeId, name: form.routeLabel || form.routeId }, ...routes]
      : routes;

  return (
    <div className="p-4 pt-16 text-transit-on-surface lg:p-8 lg:pt-8">
      <AdminPageHeader
        eyebrow="DISPATCH"
        title="Trips"
        description="Create trips and move them through boarding, departure, and completion."
        actions={
          <Button onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Trip
          </Button>
        }
      />

      <AdminCard className="mb-8">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex-1">
            <label className={adminLabelClass} htmlFor="trip-date">
              Date
            </label>
            <input
              id="trip-date"
              type="date"
              className={adminFieldClass}
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className={adminLabelClass} htmlFor="trip-status">
              Status
            </label>
            <select
              id="trip-status"
              className={adminFieldClass}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as '' | TripStatus)}
            >
              <option value="">All statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="boarding">Boarding</option>
              <option value="running">Running</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDateFilter(todayIsoDate());
                setStatusFilter('');
              }}
            >
              Today
            </Button>
          </div>
        </div>
      </AdminCard>

      {loading && <LoadingScreen variant="section" label="Loading trips…" />}
      {error && <p className="font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}

      {!loading && !error && (
        <motion.div
          className={adminTableWrapClass}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <table className={adminTableClass}>
            <thead className={adminTableHeadClass}>
              <tr>
                <th className={adminTableHeadCellClass}>Bus</th>
                <th className={adminTableHeadCellClass}>Route</th>
                <th className={adminTableHeadCellClass}>Direction</th>
                <th className={adminTableHeadCellClass}>Departure</th>
                <th className={adminTableHeadCellClass}>Seats</th>
                <th className={adminTableHeadCellClass}>Status</th>
                <th className={adminTableHeadCellClass}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {trips.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-transit-on-surface-variant"
                  >
                    No trips match these filters.
                  </td>
                </tr>
              )}
              {trips.map((trip) => (
                <tr key={trip.id} className={adminTableRowClass}>
                  <td className={adminTableCellClass}>
                    <div className="flex items-center gap-2">
                      <CalendarClock className="h-4 w-4 text-transit-primary" />
                      <span className={adminMonoClass}>{trip.busId}</span>
                    </div>
                  </td>
                  <td className={adminTableCellClass}>{trip.routeLabel}</td>
                  <td className={adminTableCellClass}>{formatDirection(trip.direction)}</td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {formatDeparture(trip.departureAt)}
                  </td>
                  <td className={adminTableCellClass}>
                    <div className={adminMonoClass}>
                      {trip.bookedCount ?? 0}/{trip.totalSeats} booked
                    </div>
                    <div className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                      {trip.availableCount ?? trip.totalSeats} free · teacher 1–
                      {trip.teacherSeatCount}
                    </div>
                  </td>
                  <td className={adminTableCellClass}>
                    <span className={`${adminBadgeBaseClass} ${tripStatusBadgeClass(trip.status)}`}>
                      {formatTripStatus(trip.status)}
                    </span>
                  </td>
                  <td className={adminTableCellClass}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(STATUS_ACTIONS[trip.status] ?? []).map((action) => (
                        <button
                          key={action.next}
                          type="button"
                          disabled={pendingId === trip.id}
                          onClick={() => handleStatus(trip, action.next)}
                          className={`inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold shadow-sm transition disabled:opacity-50 ${action.className}`}
                        >
                          {pendingId === trip.id ? 'Updating…' : action.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => openEdit(trip)}
                        className={adminIconActionClass}
                        aria-label={`Edit ${trip.busId}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={pendingId === trip.id}
                        onClick={() => handleDelete(trip)}
                        className={`${adminIconDangerClass} disabled:opacity-50`}
                        aria-label={`Delete ${trip.busId}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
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
                {editingTrip ? 'Edit Trip' : 'Add Trip'}
              </h2>
              <p className="mt-1 text-sm text-transit-on-surface-variant">
                {`Booking is free. Seats 1–${form.teacherSeatCount || 6} stay in the teacher zone until 10 minutes before departure.`}
              </p>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div>
                <label className={adminLabelClass} htmlFor="trip-bus">
                  Bus
                </label>
                <select
                  id="trip-bus"
                  className={adminFieldClass}
                  value={form.busId}
                  onChange={(event) => handleBusChange(event.target.value)}
                >
                  <option value="">Select bus</option>
                  {busOptions.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.id}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="trip-route">
                  Route
                </label>
                <select
                  id="trip-route"
                  className={adminFieldClass}
                  value={form.routeId}
                  onChange={(event) => handleRouteChange(event.target.value)}
                >
                  <option value="">Select route</option>
                  {routeOptions.map((route) => (
                    <option key={route.routeId} value={route.routeId}>
                      {route.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="trip-direction">
                  Direction
                </label>
                <select
                  id="trip-direction"
                  className={adminFieldClass}
                  value={form.direction}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      direction: event.target.value as TripDirection,
                    }))
                  }
                >
                  <option value="outbound">Outbound</option>
                  <option value="return">Return</option>
                </select>
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="trip-departure">
                  Departure
                </label>
                <input
                  id="trip-departure"
                  type="datetime-local"
                  className={adminFieldClass}
                  value={form.departureAt}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, departureAt: event.target.value }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="trip-seats">
                  Total seats
                </label>
                <input
                  id="trip-seats"
                  type="number"
                  min={1}
                  className={adminFieldClass}
                  value={form.totalSeats}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, totalSeats: Number(event.target.value) }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass} htmlFor="trip-teacher-seats">
                  Teacher seats
                </label>
                <input
                  id="trip-teacher-seats"
                  type="number"
                  min={0}
                  className={adminFieldClass}
                  value={form.teacherSeatCount}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      teacherSeatCount: Number(event.target.value),
                    }))
                  }
                />
              </div>
            </div>
            <div className={adminModalFooterClass}>
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editingTrip ? 'Update Trip' : 'Add Trip'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
