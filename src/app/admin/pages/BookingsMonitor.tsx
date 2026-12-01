import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LoadingScreen } from '../../components/LoadingScreen';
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
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import {
  adminBadgeBaseClass,
  adminFieldClass,
  adminLabelClass,
  adminMonoClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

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
    <div className="p-4 pt-16 text-transit-on-surface lg:p-8 lg:pt-8">
      <AdminPageHeader
        eyebrow="DAY-OF OPS"
        title="Bookings"
        description="Monitor free seat reservations by date, trip, and status."
      />

      <AdminCard className="mb-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className={adminLabelClass} htmlFor="monitor-date">
              Date
            </label>
            <input
              id="monitor-date"
              type="date"
              className={adminFieldClass}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setTripId('');
              }}
            />
          </div>
          <div>
            <label className={adminLabelClass} htmlFor="monitor-trip">
              Trip
            </label>
            <select
              id="monitor-trip"
              className={adminFieldClass}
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
            <label className={adminLabelClass} htmlFor="monitor-status">
              Status
            </label>
            <select
              id="monitor-status"
              className={adminFieldClass}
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
      </AdminCard>

      {loading && <LoadingScreen variant="section" label="Loading bookings…" />}
      {error && <p className="font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}

      {!loading && !error && (
        <motion.div
          className={adminTableWrapClass}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="border-b border-transit-outline-variant/30 px-4 py-4 text-sm text-transit-on-surface-variant">
            <span className={adminMonoClass}>
              {bookings.length} booking{bookings.length === 1 ? '' : 's'}
            </span>
          </div>
          <table className={adminTableClass}>
            <thead className={adminTableHeadClass}>
              <tr>
                <th className={adminTableHeadCellClass}>Passenger</th>
                <th className={adminTableHeadCellClass}>ID</th>
                <th className={adminTableHeadCellClass}>Email</th>
                <th className={adminTableHeadCellClass}>Role</th>
                <th className={adminTableHeadCellClass}>Seat</th>
                <th className={adminTableHeadCellClass}>Status</th>
                <th className={adminTableHeadCellClass}>Bus</th>
                <th className={adminTableHeadCellClass}>Route</th>
                <th className={adminTableHeadCellClass}>Departure</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-sm text-transit-on-surface-variant"
                  >
                    No bookings match these filters.
                  </td>
                </tr>
              )}
              {bookings.map((booking) => (
                <tr key={booking.id} className={adminTableRowClass}>
                  <td className={adminTableCellClass}>{booking.userName}</td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {booking.studentId || '—'}
                  </td>
                  <td className={adminTableCellClass}>{booking.userEmail || '—'}</td>
                  <td className={`${adminTableCellClass} capitalize`}>{booking.userRole}</td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>{booking.seatNo}</td>
                  <td className={adminTableCellClass}>
                    <span
                      className={`${adminBadgeBaseClass} ${bookingStatusBadgeClass(booking.status)}`}
                    >
                      {formatBookingStatus(booking.status)}
                    </span>
                  </td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {booking.trip?.busId || '—'}
                  </td>
                  <td className={adminTableCellClass}>
                    {booking.trip
                      ? `${booking.trip.routeLabel} · ${formatDirection(booking.trip.direction)}`
                      : '—'}
                  </td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {booking.trip ? formatDeparture(booking.trip.departureAt) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}
