import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarClock, Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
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

const fieldClass =
  'w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600';

const STATUS_ACTIONS: Record<
  TripStatus,
  { next: TripStatus; label: string; className: string }[]
> = {
  scheduled: [
    { next: 'boarding', label: 'Board', className: 'bg-amber-50 text-amber-800 hover:bg-amber-100' },
    { next: 'cancelled', label: 'Cancel', className: 'bg-red-50 text-red-700 hover:bg-red-100' },
  ],
  boarding: [
    { next: 'running', label: 'Depart', className: 'bg-green-50 text-green-800 hover:bg-green-100' },
    { next: 'cancelled', label: 'Cancel', className: 'bg-red-50 text-red-700 hover:bg-red-100' },
  ],
  running: [
    { next: 'completed', label: 'Complete', className: 'bg-gray-100 text-gray-800 hover:bg-gray-200' },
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
    return 'Depart this trip? Passengers still marked booked become no-shows. Students are fined; teachers are not.';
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
      if (editingTrip) {
        await apiPut(`/trips/${editingTrip.id}`, payload, true);
        toast.success('Trip updated');
      } else {
        await apiPost('/trips', payload, true);
        toast.success('Trip created');
      }
      const departureDate = form.departureAt.slice(0, 10);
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
      if (next === 'running' && updated.noShowResult) {
        const { noShows, finesCreated } = updated.noShowResult;
        toast.success(
          `Trip departed. ${noShows} no-show${noShows === 1 ? '' : 's'}, ${finesCreated} student fine${finesCreated === 1 ? '' : 's'}.`,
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
    <div className="p-4 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl">Trips</h1>
          <p className="text-gray-600">
            Create trips and move them through boarding, departure, and completion.
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Trip
        </Button>
      </div>

      <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="flex-1">
            <label className="mb-2 block text-sm text-gray-600" htmlFor="trip-date">
              Date
            </label>
            <input
              id="trip-date"
              type="date"
              className={fieldClass}
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </div>
          <div className="flex-1">
            <label className="mb-2 block text-sm text-gray-600" htmlFor="trip-status">
              Status
            </label>
            <select
              id="trip-status"
              className={fieldClass}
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
      </div>

      {loading && <p className="text-gray-600">Loading trips...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <motion.div
          className="overflow-hidden rounded-xl bg-white shadow-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Bus</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Route</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Direction</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Departure</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Seats</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {trips.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-sm text-gray-500">
                      No trips match these filters.
                    </td>
                  </tr>
                )}
                {trips.map((trip) => (
                  <tr key={trip.id} className="transition-colors hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm">
                        <CalendarClock className="h-4 w-4 text-blue-600" />
                        {trip.busId}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{trip.routeLabel}</td>
                    <td className="px-6 py-4 text-sm">{formatDirection(trip.direction)}</td>
                    <td className="px-6 py-4 text-sm">{formatDeparture(trip.departureAt)}</td>
                    <td className="px-6 py-4 text-sm">
                      <div>
                        {trip.bookedCount ?? 0}/{trip.totalSeats} booked
                      </div>
                      <div className="text-xs text-gray-500">
                        {trip.availableCount ?? trip.totalSeats} free · teacher 1–
                        {trip.teacherSeatCount}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs ${tripStatusBadgeClass(trip.status)}`}
                      >
                        {formatTripStatus(trip.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {STATUS_ACTIONS[trip.status].map((action) => (
                          <button
                            key={action.next}
                            type="button"
                            disabled={pendingId === trip.id}
                            onClick={() => handleStatus(trip, action.next)}
                            className={`rounded-lg px-2 py-1 text-xs disabled:opacity-50 ${action.className}`}
                          >
                            {action.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => openEdit(trip)}
                          className="rounded-lg p-2 text-blue-600 transition-colors hover:bg-blue-50"
                          aria-label={`Edit ${trip.busId}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={pendingId === trip.id}
                          onClick={() => handleDelete(trip)}
                          className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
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
          </div>
        </motion.div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="border-b p-6">
              <h2 className="text-2xl">{editingTrip ? 'Edit Trip' : 'Add Trip'}</h2>
              <p className="mt-1 text-sm text-gray-500">
                {`Booking is free. Seats 1–${form.teacherSeatCount || 6} stay in the teacher zone until 10 minutes before departure.`}
              </p>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm" htmlFor="trip-bus">
                  Bus
                </label>
                <select
                  id="trip-bus"
                  className={fieldClass}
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
                <label className="mb-2 block text-sm" htmlFor="trip-route">
                  Route
                </label>
                <select
                  id="trip-route"
                  className={fieldClass}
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
                <label className="mb-2 block text-sm" htmlFor="trip-direction">
                  Direction
                </label>
                <select
                  id="trip-direction"
                  className={fieldClass}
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
                <label className="mb-2 block text-sm" htmlFor="trip-departure">
                  Departure
                </label>
                <input
                  id="trip-departure"
                  type="datetime-local"
                  className={fieldClass}
                  value={form.departureAt}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, departureAt: event.target.value }))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm" htmlFor="trip-seats">
                  Total seats
                </label>
                <input
                  id="trip-seats"
                  type="number"
                  min={1}
                  className={fieldClass}
                  value={form.totalSeats}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, totalSeats: Number(event.target.value) }))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm" htmlFor="trip-teacher-seats">
                  Teacher seats
                </label>
                <input
                  id="trip-teacher-seats"
                  type="number"
                  min={0}
                  className={fieldClass}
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
            <div className="flex justify-end gap-3 border-t p-6">
              <Button onClick={closeModal} className="bg-gray-200 text-gray-800 hover:bg-gray-300">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                {saving ? 'Saving...' : editingTrip ? 'Update Trip' : 'Add Trip'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
