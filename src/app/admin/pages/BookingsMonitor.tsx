import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../../components/ui/button';
import { apiGet } from '../../lib/api';
import {
  bookingStatusBadgeClass,
  formatBookingStatus,
  formatDeparture,
  formatDirection,
  formatTripStatus,
  todayIsoDate,
} from '../../lib/booking';
import type { BookingStatus, SeatBookingRecord, TripSummary } from '../../lib/types';

const fieldClass =
  'w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600';

function tripOptionLabel(trip: TripSummary) {
  return `${trip.busId} · ${trip.routeLabel} · ${formatDirection(trip.direction)} · ${formatDeparture(trip.departureAt)}`;
}

export function BookingsMonitor() {
  const [date, setDate] = useState(todayIsoDate());
  const [status, setStatus] = useState<'' | BookingStatus>('');
  const [tripId, setTripId] = useState('');
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [bookings, setBookings] = useState<SeatBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const tripParams = new URLSearchParams();
    if (date) tripParams.set('date', date);
    tripParams.set('includeCancelled', 'true');

    const bookingParams = new URLSearchParams();
    if (date) bookingParams.set('date', date);
    if (status) bookingParams.set('status', status);
    if (tripId) bookingParams.set('tripId', tripId);

    (async () => {
      try {
        setLoading(true);
        const [tripData, bookingData] = await Promise.all([
          apiGet<TripSummary[]>(`/trips?${tripParams.toString()}`, true),
          apiGet<SeatBookingRecord[]>(`/bookings?${bookingParams.toString()}`, true),
        ]);
        if (cancelled) return;
        setTrips(tripData);
        setBookings(bookingData);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load bookings');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [date, status, tripId]);

  return (
    <div className="p-4 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl">Bookings</h1>
        <p className="text-gray-600">Monitor free seat reservations by date, trip, and status.</p>
      </div>

      <div className="mb-8 rounded-xl bg-white p-6 shadow-md">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm text-gray-600" htmlFor="monitor-date">
              Date
            </label>
            <input
              id="monitor-date"
              type="date"
              className={fieldClass}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setTripId('');
              }}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-gray-600" htmlFor="monitor-trip">
              Trip
            </label>
            <select
              id="monitor-trip"
              className={fieldClass}
              value={tripId}
              onChange={(event) => setTripId(event.target.value)}
            >
              <option value="">All trips</option>
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {tripOptionLabel(trip)} ({formatTripStatus(trip.status)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm text-gray-600" htmlFor="monitor-status">
              Status
            </label>
            <select
              id="monitor-status"
              className={fieldClass}
              value={status}
              onChange={(event) => setStatus(event.target.value as '' | BookingStatus)}
            >
              <option value="">All statuses</option>
              <option value="booked">Booked</option>
              <option value="boarded">Boarded</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No-show</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDate(todayIsoDate());
                setStatus('');
                setTripId('');
              }}
            >
              Today
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDate('');
                setTripId('');
              }}
            >
              All dates
            </Button>
          </div>
        </div>
      </div>

      {loading && <p className="text-gray-600">Loading bookings...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <motion.div
          className="overflow-hidden rounded-xl bg-white shadow-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="border-b px-6 py-4 text-sm text-gray-600">
            {bookings.length} booking{bookings.length === 1 ? '' : 's'}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Passenger</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">ID</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Email</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Role</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Seat</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Bus</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Route</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Departure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-6 py-8 text-center text-sm text-gray-500">
                      No bookings match these filters.
                    </td>
                  </tr>
                )}
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{booking.userName}</td>
                    <td className="px-6 py-4 text-sm">{booking.studentId || '—'}</td>
                    <td className="px-6 py-4 text-sm">{booking.userEmail || '—'}</td>
                    <td className="px-6 py-4 text-sm capitalize">{booking.userRole}</td>
                    <td className="px-6 py-4 text-sm">{booking.seatNo}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs ${bookingStatusBadgeClass(booking.status)}`}
                      >
                        {formatBookingStatus(booking.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">{booking.trip?.busId || '—'}</td>
                    <td className="px-6 py-4 text-sm">
                      {booking.trip
                        ? `${booking.trip.routeLabel} · ${formatDirection(booking.trip.direction)}`
                        : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {booking.trip ? formatDeparture(booking.trip.departureAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
