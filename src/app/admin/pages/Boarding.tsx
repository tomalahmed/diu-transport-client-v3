import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiGet, apiPatch } from '../../lib/api';
import {
  bookingStatusBadgeClass,
  formatBookingStatus,
  formatDeparture,
  formatDirection,
  formatTripStatus,
  todayIsoDate,
  tripStatusBadgeClass,
} from '../../lib/booking';
import type { SeatBookingRecord, TripSummary } from '../../lib/types';

const fieldClass =
  'w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600';

function tripOptionLabel(trip: TripSummary) {
  return `${trip.busId} · ${trip.routeLabel} · ${formatDirection(trip.direction)} · ${formatDeparture(trip.departureAt)} · ${formatTripStatus(trip.status)}`;
}

function canMarkBoarded(trip: TripSummary | undefined, booking: SeatBookingRecord) {
  if (!trip || booking.status !== 'booked') return false;
  return trip.status === 'scheduled' || trip.status === 'boarding';
}

export function Boarding() {
  const [date, setDate] = useState(todayIsoDate());
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [bookings, setBookings] = useState<SeatBookingRecord[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (date) params.set('date', date);

    (async () => {
      try {
        setLoadingTrips(true);
        const data = await apiGet<TripSummary[]>(`/trips?${params.toString()}`, true);
        if (cancelled) return;
        const openTrips = data.filter(
          (trip) => trip.status === 'scheduled' || trip.status === 'boarding',
        );
        setTrips(openTrips);
        setError(null);
        setSelectedId((current) => {
          if (current && openTrips.some((trip) => trip.id === current)) return current;
          return openTrips[0]?.id || '';
        });
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load trips');
        setTrips([]);
        setSelectedId('');
      } finally {
        if (!cancelled) setLoadingTrips(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [date, reloadToken]);

  useEffect(() => {
    let cancelled = false;

    if (!selectedId) {
      setBookings([]);
      setLoadingBookings(false);
      return;
    }

    (async () => {
      try {
        setLoadingBookings(true);
        const data = await apiGet<SeatBookingRecord[]>(`/bookings?tripId=${selectedId}`, true);
        if (cancelled) return;
        setBookings([...data].sort((a, b) => a.seatNo - b.seatNo));
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load bookings');
        }
      } finally {
        if (!cancelled) setLoadingBookings(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedId, reloadToken]);

  const selected = trips.find((trip) => trip.id === selectedId);
  const bookedCount = bookings.filter((booking) => booking.status === 'booked').length;
  const boardedCount = bookings.filter((booking) => booking.status === 'boarded').length;

  const markBoarded = async (booking: SeatBookingRecord) => {
    try {
      setPendingId(booking.id);
      await apiPatch(`/bookings/${booking.id}/board`, {}, true);
      toast.success(`${booking.userName} marked boarded on seat ${booking.seatNo}`);
      setReloadToken((token) => token + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark boarded');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="p-4 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl">Boarding</h1>
          <p className="text-gray-600">Pick a trip and mark booked passengers as boarded.</p>
        </div>
        <Link to="/admin/trips" className="text-sm text-blue-700 hover:underline">
          Manage trip status
        </Link>
      </div>

      <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-gray-600" htmlFor="boarding-date">
              Date
            </label>
            <input
              id="boarding-date"
              type="date"
              className={fieldClass}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-gray-600" htmlFor="boarding-trip">
              Trip
            </label>
            <select
              id="boarding-trip"
              className={fieldClass}
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              disabled={loadingTrips || trips.length === 0}
            >
              {loadingTrips && <option value="">Loading trips...</option>}
              {!loadingTrips && trips.length === 0 && (
                <option value="">No trips ready for boarding</option>
              )}
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {tripOptionLabel(trip)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <p className="mb-4 text-red-600">{error}</p>}
      {loadingTrips && <p className="text-gray-600">Loading trips...</p>}

      {!loadingTrips && trips.length === 0 && !error && (
        <div className="rounded-xl bg-white p-8 text-center shadow-md">
          <p className="text-gray-600">No trips are scheduled or boarding on this date.</p>
          <Link to="/admin/trips" className="mt-3 inline-block text-sm text-blue-700 hover:underline">
            Create a trip
          </Link>
        </div>
      )}

      {!loadingTrips && selected && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 text-sm text-gray-500">{selected.busId}</div>
              <div className="text-lg">{selected.routeLabel}</div>
              <div className="mt-1 text-sm text-gray-600">
                {formatDirection(selected.direction)} · {formatDeparture(selected.departureAt)}
              </div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
              <div className="mb-2 text-sm text-gray-600">Trip status</div>
              <span className={`inline-block rounded-full px-3 py-1 text-xs ${tripStatusBadgeClass(selected.status)}`}>
                {formatTripStatus(selected.status)}
              </span>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-2 text-2xl text-blue-600">{bookedCount}</div>
              <div className="text-sm text-gray-600">Still booked</div>
            </motion.div>
            <motion.div className="rounded-xl bg-white p-6 shadow-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <div className="mb-2 text-2xl text-green-600">{boardedCount}</div>
              <div className="text-sm text-gray-600">Boarded</div>
            </motion.div>
          </div>

          {loadingBookings && <p className="text-gray-600">Loading passengers...</p>}

          {!loadingBookings && (
            <motion.div
              className="overflow-hidden rounded-xl bg-white shadow-md"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Seat</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Passenger</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">ID</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Email</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Role</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                      <th className="px-6 py-4 text-left text-sm text-gray-600">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-sm text-gray-500">
                          No bookings for this trip.
                        </td>
                      </tr>
                    )}
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm">{booking.seatNo}</td>
                        <td className="px-6 py-4 text-sm">{booking.userName}</td>
                        <td className="px-6 py-4 text-sm">{booking.studentId || '—'}</td>
                        <td className="px-6 py-4 text-sm">{booking.userEmail || '—'}</td>
                        <td className="px-6 py-4 text-sm capitalize">{booking.userRole}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs ${bookingStatusBadgeClass(booking.status)}`}
                          >
                            {formatBookingStatus(booking.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {canMarkBoarded(selected, booking) ? (
                            <Button
                              size="sm"
                              disabled={pendingId === booking.id}
                              onClick={() => markBoarded(booking)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {pendingId === booking.id ? 'Saving...' : 'Mark Boarded'}
                            </Button>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
