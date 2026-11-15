import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BellRing,
  Bus,
  CheckCircle2,
  CircleSlash2,
  Clock,
  Expand,
  Info,
  Leaf,
  Phone,
  PlusCircle,
  QrCode,
  Radio,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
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
import type { SeatBookingRecord } from '../lib/types';
import { useMyFines } from '../lib/useMyFines';

type PassFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

function passBucket(status: SeatBookingRecord['status']): Exclude<PassFilter, 'all'> {
  if (status === 'booked') return 'upcoming';
  if (status === 'boarded') return 'completed';
  return 'cancelled';
}

function parseRouteEnds(label?: string): { from: string; to: string } {
  if (!label?.trim()) {
    return { from: 'Ashulia Campus', to: 'Destination' };
  }
  const cleaned = label.replace(/^Route\s*\d+\s*[:\-–—]?\s*/i, '').trim();
  const parts = cleaned.split(/\s*[↔→]\s*|\s+to\s+/i).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return { from: parts[0], to: parts[parts.length - 1] };
  }
  return { from: 'Ashulia Campus', to: cleaned };
}

function formatClock(iso?: string) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function formatTravelDate(iso?: string, now = Date.now()) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(date, today)) return 'Today';
  if (sameDay(date, tomorrow)) return 'Tomorrow';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function departsInLabel(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now;
  if (Number.isNaN(ms)) return 'Scheduled';
  if (ms <= 0) return 'Departing soon';
  const mins = Math.round(ms / 60000);
  if (mins < 60) return `Departs in ${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `Departs in ${hours}h` : `Departs in ${hours}h ${rem}m`;
}

function passRef(id: string) {
  return `#DIU-${id.slice(-6).toUpperCase()}`;
}

function passCode(studentId: string | undefined, bookingId: string) {
  const sid = (studentId || 'GUEST').replace(/\D/g, '').slice(-4) || '0000';
  return `DIU-${sid}-${bookingId.slice(0, 3).toUpperCase()}`;
}

function MockQr({ size = 144 }: { size?: number }) {
  return (
    <svg className="text-transit-on-surface" width={size} height={size} viewBox="0 0 140 140" fill="none" aria-hidden>
      <rect width="140" height="140" fill="white" />
      <rect x="10" y="10" width="36" height="36" rx="6" fill="#0037b0" />
      <rect x="16" y="16" width="24" height="24" rx="2" fill="white" />
      <rect x="22" y="22" width="12" height="12" rx="2" fill="#0037b0" />
      <rect x="94" y="10" width="36" height="36" rx="6" fill="#0037b0" />
      <rect x="100" y="16" width="24" height="24" rx="2" fill="white" />
      <rect x="106" y="22" width="12" height="12" rx="2" fill="#0037b0" />
      <rect x="10" y="94" width="36" height="36" rx="6" fill="#0037b0" />
      <rect x="16" y="100" width="24" height="24" rx="2" fill="white" />
      <rect x="22" y="106" width="12" height="12" rx="2" fill="#0037b0" />
      {[
        [52, 12], [66, 12], [78, 24], [52, 24], [64, 36], [20, 54], [34, 66], [48, 54], [62, 54], [76, 54],
        [90, 54], [104, 66], [118, 54], [48, 68], [76, 68], [62, 80], [90, 80], [52, 98], [66, 98], [80, 98],
        [108, 98], [120, 98], [52, 112], [80, 112], [94, 112], [108, 120], [66, 122],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" fill="#131b2e" />
      ))}
    </svg>
  );
}

function TicketNotch() {
  return (
    <div className="relative flex items-center justify-center bg-transit-surface">
      <div className="absolute -top-4 hidden h-8 w-8 rounded-full bg-transit-bg lg:block" />
      <div className="absolute -bottom-4 hidden h-8 w-8 rounded-full bg-transit-bg lg:block" />
      <div className="hidden h-[82%] w-px border-l-2 border-dashed border-transit-outline-variant lg:block" />
      <div className="relative flex h-8 w-full items-center justify-between lg:hidden">
        <div className="-ml-3 h-6 w-6 rounded-full bg-transit-bg" />
        <div className="flex-1 border-t-2 border-dashed border-transit-outline-variant" />
        <div className="-mr-3 h-6 w-6 rounded-full bg-transit-bg" />
      </div>
    </div>
  );
}

export function MyBookings() {
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const canView = isPortalBookingRole(user?.role);
  const [bookings, setBookings] = useState<SeatBookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [filter, setFilter] = useState<PassFilter>('all');
  const [cancelTarget, setCancelTarget] = useState<SeatBookingRecord | null>(null);
  const [qrTarget, setQrTarget] = useState<SeatBookingRecord | null>(null);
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

  const counts = useMemo(() => {
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;
    for (const booking of bookings) {
      const bucket = passBucket(booking.status);
      if (bucket === 'upcoming') upcoming += 1;
      else if (bucket === 'completed') completed += 1;
      else cancelled += 1;
    }
    return { upcoming, completed, cancelled, total: bookings.length };
  }, [bookings]);

  const filtered = useMemo(() => {
    if (filter === 'all') return bookings;
    return bookings.filter((booking) => passBucket(booking.status) === filter);
  }, [bookings, filter]);

  async function confirmCancel() {
    if (!cancelTarget) return;
    const booking = cancelTarget;
    setCancellingId(booking.id);
    try {
      await apiDelete(`/bookings/${booking.id}`, true);
      toast.success(`Seat ${booking.seatNo} cancelled`);
      setCancelTarget(null);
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

  const filterTabs: Array<{ key: PassFilter; label: string; count?: number }> = [
    { key: 'all', label: 'All Passes' },
    { key: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { key: 'completed', label: 'Completed', count: counts.completed },
    { key: 'cancelled', label: 'Cancelled', count: counts.cancelled },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-transit-bg pb-16">
      <div className="pointer-events-none absolute -top-32 -left-20 h-96 w-96 rounded-full bg-transit-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-[30rem] w-[30rem] rounded-full bg-transit-secondary-container/10 blur-3xl" />

      <div className="container-page relative py-10 md:py-14">
        <motion.div
          className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="max-w-2xl">
            <div className="mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-transit-surface-high px-4 py-1">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-primary-container opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-primary" />
              </span>
              <span className="font-label-caps text-[11px] tracking-wider text-transit-primary uppercase">
                Smart Card Passholder
                {user?.studentId ? ` · ID #${user.studentId}` : ''}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-transit-on-surface md:text-5xl">
              My Transit Passes &amp; History
            </h1>
            <p className="mt-2 text-base text-transit-on-surface-variant">
              Manage upcoming university departures, view boarding passes, or modify reserved student shuttle seating.
            </p>
          </div>
          <Link
            to="/booking"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-transit-primary px-6 py-3 text-sm font-semibold text-transit-on-primary shadow-xl shadow-transit-primary/25 transition hover:bg-transit-primary-container"
          >
            <PlusCircle className="h-5 w-5" />
            Book New Seat
          </Link>
        </motion.div>

        {authLoading && <p className="text-transit-on-surface-variant">Checking your session...</p>}

        {!authLoading && user && !canView && (
          <p className="text-transit-on-surface-variant">Seat bookings are available to students and teachers.</p>
        )}

        {canView && (
          <>
            <UnpaidFineBanner unpaidTotal={fines.unpaidTotal} unpaidCount={fines.unpaidCount} />
            {fines.error && <p className="mb-4 text-sm text-transit-error">{fines.error}</p>}

            {fines.fines.length > 0 && (
              <div className="mb-6 rounded-xl border border-transit-outline-variant/30 bg-transit-surface p-4 shadow-sm">
                <h2 className="mb-3 text-sm font-semibold text-transit-on-surface">Fines</h2>
                <ul className="space-y-2">
                  {fines.fines.map((fine) => (
                    <li key={fine.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-transit-on-surface-variant">
                        {fine.amount} tk
                        {fine.trip ? ` · ${fine.trip.busId} · ${formatDeparture(fine.trip.departureAt)}` : ''}
                        {fine.reason === 'no_show' ? ' · No-show' : ''}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          fine.status === 'unpaid'
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {fine.status === 'unpaid' ? 'Unpaid' : 'Paid'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="relative mb-10 overflow-hidden rounded-xl bg-transit-surface p-6 shadow-md">
              <div className="absolute top-0 left-0 h-full w-2 bg-gradient-to-b from-transit-primary via-transit-primary-container to-transit-secondary-container" />
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-transit-surface-container text-transit-primary">
                    <Bus className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-transit-on-surface">{counts.total} Trips</p>
                    <p className="text-xs font-semibold text-transit-on-surface-variant">Your booking history</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-transit-surface-container text-transit-tertiary-container">
                    <Leaf className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-transit-on-surface">{counts.upcoming} Active</p>
                    <p className="text-xs font-semibold text-transit-on-surface-variant">Upcoming reservations</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-transit-surface-container text-transit-primary-container">
                    <Clock className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-transit-on-surface">{counts.completed} Boarded</p>
                    <p className="text-xs font-semibold text-transit-on-surface-variant">Completed trips</p>
                  </div>
                </div>
                <div className="flex items-center justify-start md:justify-end">
                  <div className="inline-flex items-center gap-2 rounded-full bg-transit-surface-low px-4 py-2 text-xs font-semibold text-transit-on-surface-variant">
                    <ShieldCheck className="h-[18px] w-[18px] text-transit-tertiary" />
                    DIU Transit Pass Verified
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-transit-surface-high p-1">
                {filterTabs.map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`rounded-full px-5 py-1.5 text-sm font-semibold whitespace-nowrap transition ${
                        active
                          ? 'bg-transit-primary text-transit-on-primary shadow-sm'
                          : 'text-transit-on-surface-variant hover:text-transit-on-surface'
                      }`}
                    >
                      {tab.label}
                      {tab.count != null && (
                        <span
                          className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-transit-surface-highest text-transit-on-surface-variant'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-transit-on-surface-variant">
                <Info className="h-[18px] w-[18px]" />
                <span>Free cancellations allowed up to {CANCEL_CUTOFF_MINUTES} min prior to departure</span>
              </div>
            </div>

            {loading && <p className="text-transit-on-surface-variant">Loading bookings...</p>}
            {error && <p className="text-transit-error">{error}</p>}

            {!loading && !error && filtered.length === 0 && (
              <div className="rounded-xl border border-transit-outline-variant/30 bg-transit-surface p-10 text-center shadow-sm">
                <p className="text-transit-on-surface-variant">
                  {bookings.length === 0 ? 'You have no seat bookings yet.' : 'No passes in this filter.'}
                </p>
                <Button asChild className="mt-4 bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container">
                  <Link to="/booking">Book a seat</Link>
                </Button>
              </div>
            )}

            <div className="flex flex-col gap-8">
              {filtered.map((booking) => {
                const bucket = passBucket(booking.status);
                const trip = booking.trip;
                const ends = parseRouteEnds(trip?.routeLabel);
                const cancellable = canCancelBooking(booking.status, trip?.departureAt, now);
                const waitingOnCutoff = booking.status === 'booked' && !cancellable;
                const trackHref = trip?.busId
                  ? `/live-tracking?busId=${encodeURIComponent(trip.busId)}`
                  : '/live-tracking';
                const rebookHref = trip?.busId
                  ? `/booking?busId=${encodeURIComponent(trip.busId)}`
                  : '/booking';

                if (bucket === 'upcoming') {
                  return (
                    <article
                      key={booking.id}
                      className="group relative w-full overflow-hidden rounded-xl bg-transit-surface shadow-xl transition hover:shadow-2xl"
                    >
                      <div className="flex flex-col lg:flex-row">
                        <div className="relative flex flex-1 flex-col justify-between p-6 md:p-8">
                          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <span className="font-label-caps rounded-full bg-transit-surface-container px-4 py-1 text-[11px] font-bold tracking-wider text-transit-primary uppercase">
                                {trip?.busId ?? 'BUS'} · {trip ? formatDirection(trip.direction) : 'Trip'}
                              </span>
                              <span className="text-xs text-transit-on-surface-variant">Campus Shuttle</span>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-transit-surface-high px-4 py-1">
                              <span className="relative flex h-2.5 w-2.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed-dim opacity-75" />
                                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-transit-tertiary" />
                              </span>
                              <span className="font-label-caps text-[11px] font-bold tracking-wide text-transit-tertiary uppercase">
                                Confirmed
                                {trip?.departureAt ? ` · ${departsInLabel(trip.departureAt, now)}` : ''}
                              </span>
                            </div>
                          </div>

                          <div className="mb-8 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                            <div className="flex flex-col md:col-span-4">
                              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                                Departure Node
                              </span>
                              <span className="text-2xl font-bold text-transit-on-surface md:text-[32px] md:leading-10">
                                {ends.from}
                              </span>
                            </div>
                            <div className="flex flex-col items-center justify-center px-2 md:col-span-4">
                              <div className="flex w-full items-center gap-1">
                                <div className="h-3 w-3 shrink-0 rounded-full bg-transit-primary" />
                                <div className="relative h-0.5 flex-1 bg-gradient-to-r from-transit-primary via-transit-secondary to-transit-primary-container">
                                  <Bus className="absolute top-1/2 left-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 bg-transit-surface px-0.5 text-transit-primary-container" />
                                </div>
                                <div className="h-3 w-3 shrink-0 rounded-full bg-transit-secondary" />
                              </div>
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="font-label-caps text-[11px] text-transit-on-surface-variant">
                                  {trip?.routeLabel ?? 'Campus corridor'}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col md:col-span-4 md:text-right">
                              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                                Destination Hub
                              </span>
                              <span className="text-2xl font-bold text-transit-on-surface md:text-[32px] md:leading-10">
                                {ends.to}
                              </span>
                            </div>
                          </div>

                          <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl bg-transit-surface-low p-4 sm:grid-cols-4">
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Reserved Seat
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-primary">Seat {booking.seatNo}</p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Scheduled Departure
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-on-surface">
                                {formatClock(trip?.departureAt)}
                              </p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Travel Date
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-on-surface">
                                {formatTravelDate(trip?.departureAt, now)}
                              </p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Status
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-tertiary-container">
                                {formatBookingStatus(booking.status)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={trackHref}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-transit-surface-high px-4 py-2 text-sm font-semibold text-transit-primary transition hover:bg-transit-surface-highest"
                              >
                                <Radio className="h-[18px] w-[18px]" />
                                Track Bus Telemetry
                              </Link>
                              {cancellable && (
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(booking)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-transit-surface px-4 py-2 text-sm font-semibold text-transit-error transition hover:bg-red-50 dark:hover:bg-red-950/40"
                                >
                                  <XCircle className="h-[18px] w-[18px]" />
                                  Cancel Reservation
                                </button>
                              )}
                              {waitingOnCutoff && (
                                <span className="text-xs text-transit-on-surface-variant">
                                  Cancellation closed within {CANCEL_CUTOFF_MINUTES} min of departure
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-transit-outline">
                              Pass Ref:{' '}
                              <span className="font-semibold text-transit-on-surface">{passRef(booking.id)}</span>
                            </span>
                          </div>
                        </div>

                        <TicketNotch />

                        <div className="flex w-full shrink-0 flex-col items-center justify-between bg-transit-surface-low p-6 text-center md:p-8 lg:w-72">
                          <div className="flex w-full flex-col items-center gap-1">
                            <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                              Fast Scan Pass
                            </span>
                            <div className="relative my-2 rounded-xl bg-white p-4 shadow-sm transition duration-300 group-hover:scale-105">
                              <MockQr />
                              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-transit-surface/90 shadow-sm backdrop-blur-sm">
                                  <QrCode className="h-[18px] w-[18px] text-transit-primary" />
                                </div>
                              </div>
                            </div>
                            <span className="font-mono text-[11px] tracking-widest text-transit-on-surface">
                              {passCode(user?.studentId, booking.id)}
                            </span>
                            <span className="text-[11px] text-transit-on-surface-variant">
                              Show at boarding entrance
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setQrTarget(booking)}
                            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-transit-primary px-4 py-2 text-xs font-semibold text-transit-on-primary shadow-md shadow-transit-primary/20 transition hover:bg-transit-primary-container"
                          >
                            <Expand className="h-[18px] w-[18px]" />
                            Full Screen QR
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (bucket === 'completed') {
                  return (
                    <article
                      key={booking.id}
                      className="group relative w-full overflow-hidden rounded-xl bg-transit-surface shadow-md transition hover:shadow-lg"
                    >
                      <div className="flex flex-col lg:flex-row">
                        <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
                          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <span className="font-label-caps rounded-full bg-transit-surface-low px-4 py-1 text-[11px] font-bold tracking-wider text-transit-on-surface uppercase">
                                {trip?.busId ?? 'BUS'} · {trip ? formatDirection(trip.direction) : 'Trip'}
                              </span>
                              <span className="text-xs text-transit-on-surface-variant">Regular Fleet Coach</span>
                            </div>
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-transit-surface-container px-4 py-1">
                              <CheckCircle2 className="h-4 w-4 text-transit-tertiary" />
                              <span className="font-label-caps text-[11px] font-bold tracking-wide text-transit-tertiary uppercase">
                                Boarded &amp; Completed
                              </span>
                            </div>
                          </div>

                          <div className="mb-8 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                            <div className="md:col-span-4">
                              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                                Origin Point
                              </span>
                              <p className="text-2xl font-bold text-transit-on-surface md:text-[32px] md:leading-10">
                                {ends.from}
                              </p>
                            </div>
                            <div className="flex flex-col items-center justify-center px-2 md:col-span-4">
                              <div className="flex w-full items-center gap-1 opacity-60">
                                <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-transit-outline" />
                                <div className="h-0.5 flex-1 bg-transit-outline-variant" />
                                <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-transit-outline" />
                              </div>
                              <span className="font-label-caps mt-2 text-[11px] text-transit-on-surface-variant">
                                {trip?.routeLabel ?? 'Campus corridor'}
                              </span>
                            </div>
                            <div className="md:col-span-4 md:text-right">
                              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                                Destination
                              </span>
                              <p className="text-2xl font-bold text-transit-on-surface md:text-[32px] md:leading-10">
                                {ends.to}
                              </p>
                            </div>
                          </div>

                          <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl bg-transit-surface-low p-4 sm:grid-cols-4">
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Seat Number
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-on-surface">Seat {booking.seatNo}</p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Departure
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-on-surface">
                                {formatClock(trip?.departureAt)}
                              </p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Date
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-on-surface">
                                {formatTravelDate(trip?.departureAt, now)}
                              </p>
                            </div>
                            <div>
                              <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                                Result
                              </span>
                              <p className="mt-0.5 text-xl font-bold text-transit-tertiary">Boarded</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <Link
                              to={rebookHref}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-transit-surface-high px-4 py-2 text-sm font-semibold text-transit-on-surface transition hover:bg-transit-surface-highest"
                            >
                              <RefreshCw className="h-[18px] w-[18px]" />
                              Re-book This Route
                            </Link>
                            <span className="text-xs text-transit-outline">
                              Pass Ref:{' '}
                              <span className="font-semibold text-transit-on-surface">{passRef(booking.id)}</span>
                            </span>
                          </div>
                        </div>

                        <TicketNotch />

                        <div className="flex w-full shrink-0 flex-col items-center justify-between bg-transit-surface-low p-6 text-center md:p-8 lg:w-72">
                          <div className="my-auto flex flex-col items-center gap-2">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-transit-surface-container text-transit-tertiary">
                              <CheckCircle2 className="h-9 w-9" />
                            </div>
                            <p className="text-lg font-bold text-transit-on-surface">Trip Completed</p>
                            <p className="max-w-[200px] text-xs text-transit-on-surface-variant">
                              Arrived on {ends.to}
                              {trip?.departureAt ? ` · ${formatTravelDate(trip.departureAt, now)}` : ''}.
                            </p>
                          </div>
                          <Link
                            to={rebookHref}
                            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-transit-surface-highest px-4 py-2 text-xs font-semibold text-transit-on-surface transition hover:bg-transit-surface-high"
                          >
                            <RefreshCw className="h-[18px] w-[18px]" />
                            Re-book This Route
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                }

                const isNoShow = booking.status === 'no_show';
                return (
                  <article
                    key={booking.id}
                    className="group relative w-full overflow-hidden rounded-xl bg-transit-surface/60 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col lg:flex-row">
                      <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <span className="font-label-caps rounded-full bg-transit-surface-low px-4 py-1 text-[11px] font-bold tracking-wider text-transit-outline uppercase">
                              {trip?.busId ?? 'BUS'} · {trip ? formatDirection(trip.direction) : 'Trip'}
                            </span>
                            <span className="text-xs text-transit-outline">Coach Shuttle</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-transit-surface-high px-4 py-1">
                            <CircleSlash2 className="h-4 w-4 text-transit-on-surface-variant" />
                            <span className="font-label-caps text-[11px] font-bold tracking-wide text-transit-on-surface-variant uppercase">
                              {isNoShow ? 'No-show' : 'Cancelled by User'}
                            </span>
                          </div>
                        </div>

                        <div className="mb-8 grid grid-cols-1 items-center gap-4 opacity-70 md:grid-cols-12">
                          <div className="md:col-span-4">
                            <span className="font-label-caps text-[11px] tracking-wider text-transit-outline uppercase">
                              Origin
                            </span>
                            <p className="text-2xl font-bold text-transit-on-surface-variant md:text-[32px] md:leading-10">
                              {ends.from}
                            </p>
                          </div>
                          <div className="flex flex-col items-center justify-center px-2 md:col-span-4">
                            <div className="flex w-full items-center gap-1 opacity-40">
                              <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-transit-outline" />
                              <div className="h-0.5 flex-1 bg-transit-outline-variant" />
                              <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-transit-outline" />
                            </div>
                            <span className="font-label-caps mt-2 text-[11px] text-transit-outline">
                              {trip?.routeLabel ?? 'Campus corridor'}
                            </span>
                          </div>
                          <div className="md:col-span-4 md:text-right">
                            <span className="font-label-caps text-[11px] tracking-wider text-transit-outline uppercase">
                              Destination
                            </span>
                            <p className="text-2xl font-bold text-transit-on-surface-variant md:text-[32px] md:leading-10">
                              {ends.to}
                            </p>
                          </div>
                        </div>

                        <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl bg-transit-surface-low/60 p-4 sm:grid-cols-4">
                          <div>
                            <span className="font-label-caps text-[11px] text-transit-outline uppercase">
                              Seat Relinquished
                            </span>
                            <p className="mt-0.5 text-xl font-semibold text-transit-outline">Seat {booking.seatNo}</p>
                          </div>
                          <div>
                            <span className="font-label-caps text-[11px] text-transit-outline uppercase">
                              Departure Window
                            </span>
                            <p className="mt-0.5 text-xl font-semibold text-transit-outline">
                              {formatClock(trip?.departureAt)}
                            </p>
                          </div>
                          <div>
                            <span className="font-label-caps text-[11px] text-transit-outline uppercase">
                              Scheduled Date
                            </span>
                            <p className="mt-0.5 text-xl font-semibold text-transit-outline">
                              {formatTravelDate(trip?.departureAt, now)}
                            </p>
                          </div>
                          <div>
                            <span className="font-label-caps text-[11px] text-transit-outline uppercase">
                              Seat Pool
                            </span>
                            <p className="mt-0.5 text-xl font-semibold text-transit-tertiary">
                              {isNoShow ? 'No-show logged' : 'Quota Restored'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <Link
                            to={rebookHref}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-transit-surface-high px-4 py-2 text-sm font-semibold text-transit-primary transition hover:bg-transit-surface-highest"
                          >
                            <RefreshCw className="h-[18px] w-[18px]" />
                            Re-book this trip
                          </Link>
                          <span className="font-mono text-xs text-transit-outline">{passRef(booking.id)}</span>
                        </div>
                      </div>

                      <TicketNotch />

                      <div className="flex w-full shrink-0 flex-col items-center justify-center bg-transit-surface-low/40 p-6 text-center md:p-8 lg:w-72">
                        <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-transit-surface-high text-transit-outline">
                          <CircleSlash2 className="h-7 w-7" />
                        </div>
                        <p className="text-lg font-semibold text-transit-on-surface-variant">
                          {isNoShow ? 'Marked No-show' : 'Seat Released'}
                        </p>
                        <p className="mt-1 max-w-[200px] text-xs text-transit-outline">
                          {isNoShow
                            ? 'This reservation was marked as a no-show after departure.'
                            : `Cancelled before the ${CANCEL_CUTOFF_MINUTES}-minute departure limit.`}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="flex flex-col gap-1 rounded-xl bg-transit-surface p-6 shadow-sm">
                <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg bg-transit-surface-container text-transit-primary">
                  <Phone className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-transit-on-surface">Offline Pass Guarantee</h2>
                <p className="text-xs leading-relaxed text-transit-on-surface-variant">
                  Keep this page open or screenshot your QR stub before boarding. You can still present it at the gate
                  if campus signal drops.
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-xl bg-transit-surface p-6 shadow-sm">
                <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg bg-transit-surface-container text-transit-tertiary">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-transit-on-surface">Seating Exchange Desk</h2>
                <p className="text-xs leading-relaxed text-transit-on-surface-variant">
                  Need an emergency seat switch for mobility or class changes? Contact ground dispatch at Terminal Bay
                  1 — cancellations remain free until the cutoff.
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-xl bg-transit-surface p-6 shadow-sm">
                <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg bg-transit-surface-container text-transit-primary-container">
                  <BellRing className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold text-transit-on-surface">Automated Notifications</h2>
                <p className="text-xs leading-relaxed text-transit-on-surface-variant">
                  Arrival alerts fire when your tracked shuttle nears the stop. Keep device notifications enabled for
                  Live Tracking pings.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {qrTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transit-inverse/60 p-4 backdrop-blur-md">
          <div className="relative flex w-full max-w-sm flex-col items-center rounded-xl bg-transit-surface p-8 shadow-2xl">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setQrTarget(null)}
              className="absolute top-4 right-4 rounded-full p-1 text-transit-on-surface-variant hover:bg-transit-surface-high"
            >
              <X className="h-6 w-6" />
            </button>
            <span className="font-label-caps mb-1 text-[11px] font-bold tracking-wider text-transit-primary uppercase">
              DIU Campus Transit
            </span>
            <h3 className="text-center text-xl font-bold text-transit-on-surface">Boarding Gate Pass</h3>
            <span className="mb-4 text-xs text-transit-on-surface-variant">Present at the boarding entrance</span>
            <div className="mb-4 rounded-xl border-2 border-transit-primary/20 bg-white p-6 shadow-lg">
              <MockQr size={224} />
            </div>
            <div className="mb-4 flex w-full items-center justify-between rounded-xl bg-transit-surface-low p-4 text-left">
              <div>
                <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                  Seat &amp; Shuttle
                </span>
                <p className="text-lg font-bold text-transit-primary">
                  Seat {qrTarget.seatNo} · {qrTarget.trip?.busId ?? 'BUS'}
                </p>
              </div>
              <div className="text-right">
                <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">Departure</span>
                <p className="text-lg font-bold text-transit-on-surface">
                  {formatClock(qrTarget.trip?.departureAt)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setQrTarget(null)}
              className="w-full rounded-xl bg-transit-primary px-4 py-2.5 text-sm font-semibold text-transit-on-primary"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transit-inverse/60 p-4 backdrop-blur-md">
          <div className="relative flex w-full max-w-md flex-col rounded-xl bg-transit-surface p-8 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-transit-error dark:bg-red-500/15">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <h3 className="mb-1 text-xl font-bold text-transit-on-surface">Confirm Cancellation?</h3>
            <p className="mb-6 text-sm text-transit-on-surface-variant">
              Cancel your reservation for{' '}
              <span className="font-bold text-transit-on-surface">Seat {cancelTarget.seatNo}</span> on departure{' '}
              <span className="font-bold text-transit-on-surface">
                {formatClock(cancelTarget.trip?.departureAt)}
              </span>
              ? The seat returns to the open booking pool immediately.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl bg-transit-surface-high px-4 py-2 text-sm font-semibold text-transit-on-surface transition hover:bg-transit-surface-highest"
              >
                Keep Reservation
              </button>
              <button
                type="button"
                disabled={cancellingId === cancelTarget.id}
                onClick={confirmCancel}
                className="rounded-xl bg-transit-error px-4 py-2 text-sm font-semibold text-white shadow-md shadow-transit-error/25 disabled:opacity-60"
              >
                {cancellingId === cancelTarget.id ? 'Cancelling...' : 'Cancel Pass'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
