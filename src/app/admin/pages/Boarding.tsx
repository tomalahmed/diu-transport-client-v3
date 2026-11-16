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
    <div className="p-4 pt-16 text-transit-on-surface lg:p-8 lg:pt-8">
      <AdminPageHeader
        eyebrow="DAY-OF OPS"
        title="Boarding"
        description="Pick a trip and mark booked passengers as boarded."
        actions={
          <Link
            to="/admin/trips"
            className="text-sm text-transit-primary hover:underline"
          >
            Manage trip status
          </Link>
        }
      />

      <AdminCard className="mb-8">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={adminLabelClass} htmlFor="boarding-date">
              Date
            </label>
            <input
              id="boarding-date"
              type="date"
              className={adminFieldClass}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div>
            <label className={adminLabelClass} htmlFor="boarding-trip">
              Trip
            </label>
            <select
              id="boarding-trip"
              className={adminFieldClass}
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
      </AdminCard>

      {error && <p className="mb-4 font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}
      {loadingTrips && (
        <p className="font-mono text-sm text-transit-on-surface-variant">Loading trips...</p>
      )}

      {!loadingTrips && trips.length === 0 && !error && (
        <AdminCard className="text-center">
          <p className="text-transit-on-surface-variant">
            No trips are scheduled or boarding on this date.
          </p>
          <Link
            to="/admin/trips"
            className="mt-3 inline-block text-sm text-transit-primary hover:underline"
          >
            Create a trip
          </Link>
        </AdminCard>
      )}

      {!loadingTrips && selected && (
        <>
          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <AdminCard rim>
                <div className={`mb-2 text-sm text-transit-on-surface-variant ${adminMonoClass}`}>
                  {selected.busId}
                </div>
                <div className="text-lg font-semibold tracking-tight">{selected.routeLabel}</div>
                <div className={`mt-1 text-sm text-transit-on-surface-variant ${adminMonoClass}`}>
                  {formatDirection(selected.direction)} · {formatDeparture(selected.departureAt)}
                </div>
              </AdminCard>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <AdminCard rim>
                <div className="mb-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
                  Trip status
                </div>
                <span className={`${adminBadgeBaseClass} ${tripStatusBadgeClass(selected.status)}`}>
                  {formatTripStatus(selected.status)}
                </span>
              </AdminCard>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <AdminCard rim>
                <div className={`mb-2 text-2xl font-semibold tracking-tight text-cyan-600 dark:text-cyan-300 ${adminMonoClass}`}>
                  {bookedCount}
                </div>
                <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
                  Still booked
                </div>
              </AdminCard>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <AdminCard rim>
                <div className={`mb-2 text-2xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-300 ${adminMonoClass}`}>
                  {boardedCount}
                </div>
                <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
                  Boarded
                </div>
              </AdminCard>
            </motion.div>
          </div>

          {loadingBookings && (
            <p className="font-mono text-sm text-transit-on-surface-variant">Loading passengers...</p>
          )}

          {!loadingBookings && (
            <motion.div
              className={adminTableWrapClass}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <table className={adminTableClass}>
                <thead className={adminTableHeadClass}>
                  <tr>
                    <th className={adminTableHeadCellClass}>Seat</th>
                    <th className={adminTableHeadCellClass}>Passenger</th>
                    <th className={adminTableHeadCellClass}>ID</th>
                    <th className={adminTableHeadCellClass}>Email</th>
                    <th className={adminTableHeadCellClass}>Role</th>
                    <th className={adminTableHeadCellClass}>Status</th>
                    <th className={adminTableHeadCellClass}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-sm text-transit-on-surface-variant"
                      >
                        No bookings for this trip.
                      </td>
                    </tr>
                  )}
                  {bookings.map((booking) => (
                    <tr key={booking.id} className={adminTableRowClass}>
                      <td className={`${adminTableCellClass} ${adminMonoClass}`}>{booking.seatNo}</td>
                      <td className={adminTableCellClass}>{booking.userName}</td>
                      <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                        {booking.studentId || '—'}
                      </td>
                      <td className={adminTableCellClass}>{booking.userEmail || '—'}</td>
                      <td className={`${adminTableCellClass} capitalize`}>{booking.userRole}</td>
                      <td className={adminTableCellClass}>
                        <span
                          className={`${adminBadgeBaseClass} ${bookingStatusBadgeClass(booking.status)}`}
                        >
                          {formatBookingStatus(booking.status)}
                        </span>
                      </td>
                      <td className={adminTableCellClass}>
                        {canMarkBoarded(selected, booking) ? (
                          <Button
                            size="sm"
                            disabled={pendingId === booking.id}
                            onClick={() => markBoarded(booking)}
                          >
                            {pendingId === booking.id ? 'Saving...' : 'Mark Boarded'}
                          </Button>
                        ) : (
                          <span className="text-xs text-transit-on-surface-variant">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
