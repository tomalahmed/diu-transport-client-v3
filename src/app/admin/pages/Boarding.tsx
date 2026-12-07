import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Bus, CircleCheck, ClipboardCheck, Ticket } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { cn } from '../../components/ui/utils';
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
import { AdminStat } from '../components/AdminStat';
import {
  adminBadgeBaseClass,
  adminFieldClass,
  adminLabelClass,
  adminMonoClass,
  adminStatusChipClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

type BoardingView = 'all' | 'not_boarded';

function tripOptionLabel(trip: TripSummary) {
  return `${trip.busId} · ${trip.routeLabel} · ${formatDirection(trip.direction)} · ${formatDeparture(trip.departureAt)} · ${formatTripStatus(trip.status)}`;
}

function canMarkBoarded(trip: TripSummary | undefined, booking: SeatBookingRecord) {
  if (!trip || booking.status !== 'booked') return false;
  return trip.status === 'scheduled' || trip.status === 'boarding';
}

function canMarkNotBoarded(trip: TripSummary | undefined, booking: SeatBookingRecord) {
  if (!trip || booking.status !== 'booked') return false;
  if (booking.userRole !== 'student') return false;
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
  const [view, setView] = useState<BoardingView>('all');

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
  const notBoardedStudents = useMemo(
    () =>
      bookings.filter(
        (booking) => booking.status === 'booked' && booking.userRole === 'student',
      ),
    [bookings],
  );

  const visibleBookings = view === 'not_boarded' ? notBoardedStudents : bookings;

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

  const markNotBoarded = async (booking: SeatBookingRecord) => {
    try {
      setPendingId(booking.id);
      const result = await apiPatch<{ fineCreated?: boolean }>(
        `/bookings/${booking.id}/not-boarded`,
        {},
        true,
      );
      toast.success(
        result.fineCreated
          ? `${booking.userName} marked no-show — unpaid fine created`
          : `${booking.userName} marked no-show`,
      );
      setReloadToken((token) => token + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark not boarded');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="p-4 text-transit-on-surface sm:p-6 lg:p-8">
      <AdminPageHeader
        eyebrow="DAY-OF OPS"
        title="Boarding"
        description="Mark Boarded for arrivals. Open Not boarded to list students still Booked and Mark Not Boarded to apply no-show + unpaid fine immediately. Remaining booked seats still fine on Depart."
        actions={
          <Link
            to="/admin/trips"
            className="inline-flex h-8 items-center rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-3 text-xs font-semibold text-transit-primary transition hover:bg-transit-surface-high"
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
        <p className="mt-4 text-xs text-transit-on-surface-variant">
          Tip: <span className="font-semibold text-transit-on-surface">Mark Boarded</span> for
          arrivals. Use{' '}
          <span className="font-semibold text-transit-on-surface">Not boarded</span> to fine
          student absentees now, or leave them Booked and hit{' '}
          <span className="font-semibold text-transit-on-surface">Depart</span> later.
        </p>
      </AdminCard>

      {error && <p className="mb-4 font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}
      {loadingTrips && <LoadingScreen variant="section" label="Loading trips…" />}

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
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setView('all')}
              className={cn(
                'inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition',
                view === 'all'
                  ? 'bg-transit-primary text-transit-on-primary shadow-sm'
                  : 'bg-transit-surface-low text-transit-on-surface-variant hover:bg-transit-surface-high',
              )}
            >
              All passengers
            </button>
            <button
              type="button"
              onClick={() => setView('not_boarded')}
              className={cn(
                'inline-flex h-8 items-center rounded-lg px-3 text-xs font-semibold transition',
                view === 'not_boarded'
                  ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-500'
                  : 'bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25',
              )}
            >
              Not boarded ({notBoardedStudents.length} students)
            </button>
            <Link
              to="/admin/fines"
              className="inline-flex h-8 items-center rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-3 text-xs font-semibold text-transit-primary transition hover:bg-transit-surface-high"
            >
              Open Fines
            </Link>
          </div>

          <div className="mb-8 grid gap-6 md:grid-cols-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <AdminCard className="h-full">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300">
                  <Bus className="h-5 w-5" aria-hidden="true" />
                </span>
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
              <AdminCard className="h-full">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300">
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                </span>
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
              <AdminStat
                label="Still booked"
                value={bookedCount}
                icon={Ticket}
                tint="bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
                valueClass="text-cyan-600 dark:text-cyan-300"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <AdminStat
                label="Boarded"
                value={boardedCount}
                icon={CircleCheck}
                tint="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                valueClass="text-emerald-600 dark:text-emerald-300"
              />
            </motion.div>
          </div>

          {view === 'not_boarded' && (
            <p className="mb-4 text-sm text-transit-on-surface-variant">
              Students still marked Booked. <span className="font-semibold text-transit-on-surface">Mark Not Boarded</span> sets
              no-show and creates an unpaid fine (live to the student). Teachers are hidden here.
            </p>
          )}

          {loadingBookings && <LoadingScreen variant="section" label="Loading passengers…" />}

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
                  {visibleBookings.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-sm text-transit-on-surface-variant"
                      >
                        {view === 'not_boarded'
                          ? 'No students left booked — everyone boarded or already no-show.'
                          : 'No bookings for this trip.'}
                      </td>
                    </tr>
                  )}
                  {visibleBookings.map((booking) => (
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
                        <div className="flex flex-wrap gap-2">
                          {canMarkBoarded(selected, booking) && (
                            <Button
                              size="sm"
                              disabled={pendingId === booking.id}
                              onClick={() => void markBoarded(booking)}
                              className={cn(
                                'h-8 border-0 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
                                'dark:bg-emerald-500/90 dark:text-white dark:hover:bg-emerald-500',
                              )}
                            >
                              {pendingId === booking.id ? 'Boarding…' : 'Mark Boarded'}
                            </Button>
                          )}
                          {canMarkNotBoarded(selected, booking) && (
                            <Button
                              size="sm"
                              disabled={pendingId === booking.id}
                              onClick={() => void markNotBoarded(booking)}
                              className={cn(
                                'h-8 border-0 bg-amber-600 text-white shadow-sm hover:bg-amber-700',
                                'dark:bg-amber-500/90 dark:text-white dark:hover:bg-amber-500',
                              )}
                            >
                              {pendingId === booking.id ? 'Saving…' : 'Mark Not Boarded'}
                            </Button>
                          )}
                          {!canMarkBoarded(selected, booking) &&
                            !canMarkNotBoarded(selected, booking) &&
                            (booking.status === 'boarded' ? (
                              <span
                                className={`${adminBadgeBaseClass} ${adminStatusChipClass.success}`}
                              >
                                Boarded
                              </span>
                            ) : booking.status === 'no_show' ? (
                              <span
                                className={`${adminBadgeBaseClass} ${adminStatusChipClass.warning}`}
                              >
                                No-show
                              </span>
                            ) : booking.status === 'booked' ? (
                              <span className="text-xs text-transit-on-surface-variant">
                                Waiting — board when trip is scheduled/boarding
                              </span>
                            ) : (
                              <span className="text-xs text-transit-on-surface-variant">
                                {formatBookingStatus(booking.status)}
                              </span>
                            ))}
                        </div>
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
