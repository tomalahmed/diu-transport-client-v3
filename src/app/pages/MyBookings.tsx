import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Bus, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { UnpaidFineBanner } from '../components/UnpaidFineBanner';
import { useAuth } from '../context/AuthContext';
import { apiDelete, apiGet } from '../lib/api';
import {
  CANCEL_CUTOFF_MINUTES,
  canCancelBooking,
  formatBookingStatus,
  formatDeparture,
  formatDirection,
  isPortalBookingRole,
} from '../lib/booking';
import type { BookingStatus, SeatBookingRecord } from '../lib/types';
import { useMyFines } from '../lib/useMyFines';

const STATUS_STYLES: Record<BookingStatus, string> = {
  booked: 'bg-blue-100 text-blue-800',
  boarded: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-100 text-slate-600',
  no_show: 'bg-amber-100 text-amber-900',
};

export function MyBookings() {
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const canView = isPortalBookingRole(user?.role);
  const [bookings, setBookings] = useState<SeatBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const fines = useMyFines(canView);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!canView) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;

    async function loadBookings() {
      try {
        setLoading(true);
        const data = await apiGet<SeatBookingRecord[]>('/bookings/me', true);
        if (cancelled) return;
        setBookings(data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load bookings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBookings();
    return () => {
      cancelled = true;
    };
  }, [canView]);

  async function handleCancel(booking: SeatBookingRecord) {
    setCancellingId(booking.id);
    try {
      await apiDelete(`/bookings/${booking.id}`, true);
      toast.success(`Seat ${booking.seatNo} cancelled`);
      const data = await apiGet<SeatBookingRecord[]>('/bookings/me', true);
      setBookings(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not cancel this booking');
    } finally {
      setCancellingId(null);
    }
  }

  if (!authLoading && !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <div className="min-h-screen py-16">
      <div className="container-page">
        <motion.div
          className="mb-10 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-4xl text-slate-900 md:text-5xl">My bookings</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Reserved seats can be cancelled until {CANCEL_CUTOFF_MINUTES} minutes before departure.
          </p>
          <Link to="/booking" className="mt-3 inline-block text-sm text-blue-700 hover:underline">
            Book a seat
          </Link>
        </motion.div>

        {authLoading && <p className="text-center text-slate-600">Checking your session...</p>}

        {!authLoading && user && !canView && (
          <p className="text-center text-slate-600">Seat bookings are available to students and teachers.</p>
        )}

        {canView && (
          <div className="mx-auto max-w-3xl space-y-4">
            <UnpaidFineBanner unpaidTotal={fines.unpaidTotal} unpaidCount={fines.unpaidCount} />
            {fines.error && <p className="text-sm text-red-600">{fines.error}</p>}

            {fines.fines.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="mb-3 text-sm font-medium text-slate-900">Fines</h2>
                <ul className="space-y-2">
                  {fines.fines.map((fine) => (
                    <li key={fine.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-slate-700">
                        {fine.amount} tk
                        {fine.trip ? ` · ${fine.trip.busId} · ${formatDeparture(fine.trip.departureAt)}` : ''}
                        {fine.reason === 'no_show' ? ' · No-show' : ''}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          fine.status === 'unpaid' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {fine.status === 'unpaid' ? 'Unpaid' : 'Paid'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {loading && <p className="text-slate-600">Loading bookings...</p>}
            {error && <p className="text-red-600">{error}</p>}

            {!loading && !error && bookings.length === 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <p className="text-slate-600">You have no seat bookings yet.</p>
                <Button asChild className="mt-4 bg-blue-700 text-white hover:bg-blue-800">
                  <Link to="/booking">Book a seat</Link>
                </Button>
              </div>
            )}

            {bookings.map((booking) => {
              const departureAt = booking.trip?.departureAt;
              const cancellable = canCancelBooking(booking.status, departureAt, now);
              const waitingOnCutoff = booking.status === 'booked' && !cancellable;

              return (
                <article key={booking.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg text-slate-900">Seat {booking.seatNo}</p>
                      <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                        <Bus className="h-4 w-4 text-blue-700" />
                        {booking.trip
                          ? `${booking.trip.busId} · ${formatDirection(booking.trip.direction)}`
                          : 'Trip details unavailable'}
                      </p>
                      {booking.trip && (
                        <>
                          <p className="mt-1 text-sm text-slate-600">{booking.trip.routeLabel}</p>
                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                            <Clock className="h-4 w-4" />
                            {formatDeparture(booking.trip.departureAt)}
                          </p>
                        </>
                      )}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${STATUS_STYLES[booking.status]}`}>
                      {formatBookingStatus(booking.status)}
                    </span>
                  </div>

                  {cancellable && (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4 border-red-200 text-red-700 hover:bg-red-50"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking)}
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel booking'}
                    </Button>
                  )}
                  {waitingOnCutoff && (
                    <p className="mt-4 text-sm text-slate-500">
                      Cancellation closes {CANCEL_CUTOFF_MINUTES} minutes before departure.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
