import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import {
  Bus,
  Calendar,
  CheckCircle2,
  Clock,
  QrCode,
  Route,
  Ticket,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { LoadingScreen } from '../components/LoadingScreen';
import { SeatMap } from '../components/SeatMap';
import { Button } from '../components/ui/button';
import { UnpaidFineBanner } from '../components/UnpaidFineBanner';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiGet, apiPost } from '../lib/api';
import {
  TEACHER_SEAT_RELEASE_MINUTES,
  clampBookingDate,
  formatDeparture,
  formatDirection,
  formatTripStatus,
  isBookableTripStatus,
  isPortalBookingRole,
  todayIsoDate,
} from '../lib/booking';
import { getSocket, joinTrip, leaveTrip } from '../lib/socket';
import type { SeatsUpdatedEvent, SeatCell, TripSeatsResponse, TripSummary } from '../lib/types';
import { useMyFines } from '../lib/useMyFines';

function departureLabel(trip: TripSummary) {
  const time = new Date(trip.departureAt);
  const clock = Number.isNaN(time.getTime())
    ? trip.departureAt
    : time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${clock} · ${trip.busId} · ${formatDirection(trip.direction)}`;
}

function seatTypeLabel(seatNo: number, teacherSeatCount: number) {
  if (seatNo <= teacherSeatCount) return 'Faculty';
  return 'General';
}

export function Booking() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const canBook = isPortalBookingRole(user?.role);
  const isStudent = user?.role === 'student';

  const busId = (searchParams.get('busId') || '').trim();
  const today = todayIsoDate();
  const rawDate = searchParams.get('date') || '';
  const date = clampBookingDate(rawDate);

  const tripQueryKey = `${date}|${busId}`;
  const [tripData, setTripData] = useState<{ key: string; trips: TripSummary[] } | null>(null);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const tripsMatchQuery = tripData?.key === tripQueryKey;
  const trips = tripsMatchQuery ? tripData.trips : [];
  const waitingForTrips = !tripsMatchQuery || tripsLoading;
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
  const [corridorKey, setCorridorKey] = useState<string>('all');
  const [seatData, setSeatData] = useState<{
    tripId: string;
    seats: SeatCell[];
    teacherSeatsReleased: boolean;
  } | null>(null);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState<string | null>(null);
  const [selectedSeatNo, setSelectedSeatNo] = useState<number | null>(null);
  const [selectedSeatTripId, setSelectedSeatTripId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmedSeatNo, setConfirmedSeatNo] = useState<number | null>(null);

  const fines = useMyFines(canBook);
  const fineBlocksBooking = isStudent && fines.unpaidTotal > 0;

  const corridors = useMemo(() => {
    const map = new Map<string, string>();
    for (const trip of trips) {
      const key = trip.routeId || trip.routeLabel;
      if (!map.has(key)) map.set(key, trip.routeLabel);
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [trips]);

  const filteredTrips = useMemo(() => {
    if (corridorKey === 'all') return trips;
    return trips.filter((trip) => (trip.routeId || trip.routeLabel) === corridorKey);
  }, [trips, corridorKey]);

  const selectedTrip = filteredTrips.find((trip) => trip.id === selectedTripId) ?? null;
  const seats = seatData?.tripId === selectedTripId ? seatData.seats : [];
  const teacherSeatsReleased =
    seatData?.tripId === selectedTripId
      ? seatData.teacherSeatsReleased
      : Boolean(selectedTrip?.teacherSeatsReleased);
  const activeSeatNo = selectedSeatTripId === selectedTripId ? selectedSeatNo : null;
  const mySeat = seats.find((seat) => seat.state === 'mine') ?? null;
  const tripOpen = selectedTrip ? isBookableTripStatus(selectedTrip.status) : false;
  const teacherSeatCount = selectedTrip?.teacherSeatCount ?? 6;

  function setDate(nextDate: string) {
    const params = new URLSearchParams(searchParams);
    params.set('date', clampBookingDate(nextDate));
    setSearchParams(params, { replace: true });
  }

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const current = params.get('date') || '';
    if (current !== date) {
      params.set('date', date);
      setSearchParams(params, { replace: true });
    }
  }, [date, searchParams, setSearchParams]);

  function clearBusFilter() {
    const params = new URLSearchParams(searchParams);
    params.delete('busId');
    if (!params.get('date')) {
      params.set('date', date);
    }
    setSearchParams(params, { replace: true });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadTrips() {
      try {
        setTripsLoading(true);
        setTripsError(null);
        const params = new URLSearchParams({ date });
        if (busId) params.set('busId', busId);
        const data = await apiGet<TripSummary[]>(`/trips?${params.toString()}`);
        if (cancelled) return;
        const openTrips = data.filter((trip) => trip.status !== 'completed');
        setTripData({ key: tripQueryKey, trips: openTrips });
        setTripsError(null);
      } catch (err) {
        if (cancelled) return;
        setTripData({ key: tripQueryKey, trips: [] });
        setTripsError(err instanceof Error ? err.message : 'Failed to load trips');
      } finally {
        if (!cancelled) setTripsLoading(false);
      }
    }

    loadTrips();
    return () => {
      cancelled = true;
    };
  }, [date, busId, refreshKey, tripQueryKey]);

  useEffect(() => {
    setCorridorKey('all');
  }, [tripQueryKey]);

  useEffect(() => {
    if (filteredTrips.length === 0) {
      setSelectedTripId(null);
      return;
    }

    setSelectedTripId((current) => {
      if (current && filteredTrips.some((trip) => trip.id === current)) {
        return current;
      }
      const preferred = filteredTrips.find((trip) => isBookableTripStatus(trip.status)) ?? filteredTrips[0];
      return preferred.id;
    });
  }, [filteredTrips]);

  useEffect(() => {
    setSeatsError(null);
  }, [selectedTripId]);

  useEffect(() => {
    if (!selectedTripId || !canBook) {
      return undefined;
    }

    let cancelled = false;
    const tripId = selectedTripId;
    setSeatsLoading(true);

    apiGet<TripSeatsResponse>(`/trips/${tripId}/seats`, true)
      .then((data) => {
        if (cancelled) return;
        setSeatData({
          tripId,
          seats: data.seats,
          teacherSeatsReleased: data.teacherSeatsReleased,
        });
        setSeatsError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSeatsError(err instanceof Error ? err.message : 'Failed to load seats');
      })
      .finally(() => {
        if (!cancelled) setSeatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTripId, canBook, refreshKey]);

  useEffect(() => {
    if (!selectedTripId || !canBook) {
      return undefined;
    }

    joinTrip(selectedTripId);
    const socket = getSocket();

    const refreshSeats = (event: SeatsUpdatedEvent) => {
      if (event?.tripId && event.tripId !== selectedTripId) {
        return;
      }
      setRefreshKey((current) => current + 1);
    };

    socket.on('seatsUpdated', refreshSeats);
    socket.on('teacherSeatsReleased', refreshSeats);

    return () => {
      socket.off('seatsUpdated', refreshSeats);
      socket.off('teacherSeatsReleased', refreshSeats);
      leaveTrip(selectedTripId);
    };
  }, [selectedTripId, canBook]);

  useEffect(() => {
    if (activeSeatNo == null || seats.length === 0) {
      return;
    }
    const seat = seats.find((item) => item.seatNo === activeSeatNo);
    if (!seat || seat.state !== 'free') {
      setSelectedSeatNo(null);
    }
  }, [seats, activeSeatNo]);

  function selectSeat(seatNo: number) {
    if (!selectedTripId) return;
    setSelectedSeatTripId(selectedTripId);
    setSelectedSeatNo(seatNo);
  }

  async function handleBook() {
    if (!selectedTrip || activeSeatNo == null || submitting) {
      return;
    }

    setSubmitting(true);
    try {
      await apiPost('/bookings', { tripId: selectedTrip.id, seatNo: activeSeatNo }, true);
      setConfirmedSeatNo(activeSeatNo);
      setConfirmOpen(true);
      toast.success(`Seat ${activeSeatNo} booked`);
      setSelectedSeatNo(null);
      setRefreshKey((current) => current + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not book this seat');
      setRefreshKey((current) => current + 1);
      if (err instanceof ApiError && err.status === 403) {
        fines.reload();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const bookDisabled =
    submitting ||
    !tripOpen ||
    fineBlocksBooking ||
    Boolean(mySeat) ||
    activeSeatNo == null;

  let bookHint = 'Select an available seat, then confirm.';
  if (fineBlocksBooking) {
    bookHint = 'Clear the unpaid fine with an admin before booking again.';
  } else if (mySeat) {
    bookHint = `You already have seat ${mySeat.seatNo} on this trip.`;
  } else if (selectedTrip && !tripOpen) {
    bookHint = `This trip is ${formatTripStatus(selectedTrip.status).toLowerCase()}. Booking is open while scheduled or boarding.`;
  } else if (activeSeatNo != null) {
    bookHint = `Seat ${activeSeatNo} will be reserved for you — free booking.`;
  }

  const showActionBar = canBook && selectedTrip && activeSeatNo != null && !mySeat && tripOpen && !fineBlocksBooking;

  return (
    <div className="relative min-h-screen overflow-hidden bg-transit-bg pb-28">
      <div className="pointer-events-none absolute -top-32 left-1/4 -z-10 h-96 w-96 rounded-full bg-transit-primary-container/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 right-10 -z-10 h-80 w-80 rounded-full bg-transit-secondary-container/15 blur-3xl" />

      <div className="page-stage container-page py-10 md:py-14">
        <motion.div
          className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="max-w-2xl">
            <div className="font-label-caps mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-transit-surface-high px-3 py-0.5 text-[11px] tracking-wider text-transit-primary uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-transit-primary" />
              Direct Fleet Reservation
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-transit-on-surface md:text-4xl">
              Reserve Your Campus Seat
            </h1>
            <p className="mt-2 text-base text-transit-on-surface-variant">
              Guaranteed comfortable commute. Free reservations for registered students &amp; faculty
              with instant boarding confirmation.
            </p>
          </div>
          {canBook && (
            <Link
              to="/my-bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-transit-surface-low px-4 py-2 text-sm font-semibold text-transit-primary transition hover:bg-transit-surface-container"
            >
              <Ticket className="h-5 w-5" />
              View My Bookings
            </Link>
          )}
        </motion.div>

        {canBook && (
          <div className="mb-6">
            <UnpaidFineBanner unpaidTotal={fines.unpaidTotal} unpaidCount={fines.unpaidCount} />
          </div>
        )}

        <div className="mb-8 rounded-xl bg-transit-surface/90 p-5 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl md:p-6">
          <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                Travel Date
              </span>
              <div className="relative flex items-center rounded-xl bg-transit-surface-low px-4 py-2.5">
                <Calendar className="mr-2 h-5 w-5 shrink-0 text-transit-primary" />
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full cursor-pointer bg-transparent text-sm font-semibold text-transit-on-surface focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                Corridor / Line
              </span>
              <div className="relative flex items-center rounded-xl bg-transit-surface-low px-4 py-2.5">
                <Route className="mr-2 h-5 w-5 shrink-0 text-transit-primary" />
                <select
                  value={corridorKey}
                  onChange={(event) => setCorridorKey(event.target.value)}
                  className="w-full appearance-none bg-transparent text-sm font-semibold text-transit-on-surface focus:outline-none"
                >
                  <option value="all">All corridors</option>
                  {corridors.map((corridor) => (
                    <option key={corridor.key} value={corridor.key}>
                      {corridor.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                Departure Window
              </span>
              <div className="relative flex items-center rounded-xl bg-transit-surface-low px-4 py-2.5">
                <Clock className="mr-2 h-5 w-5 shrink-0 text-transit-primary" />
                <select
                  value={selectedTripId ?? ''}
                  onChange={(event) => setSelectedTripId(event.target.value || null)}
                  disabled={filteredTrips.length === 0}
                  className="w-full appearance-none bg-transparent text-sm font-semibold text-transit-on-surface focus:outline-none disabled:opacity-60"
                >
                  {filteredTrips.length === 0 && <option value="">No departures</option>}
                  {filteredTrips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {departureLabel(trip)}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          {busId && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-transit-primary/20 bg-transit-surface-low px-3 py-2 text-sm text-transit-on-surface">
              <Bus className="h-4 w-4 text-transit-primary" />
              <span>Filtered to {busId}</span>
              <button type="button" onClick={clearBusFilter} className="font-semibold text-transit-primary underline">
                Show all buses
              </button>
            </div>
          )}
        </div>

        {waitingForTrips && trips.length === 0 && (
          <LoadingScreen variant="section" label="Loading trips…" className="mb-6 min-h-[28vh] py-8" />
        )}
        {!waitingForTrips && tripsError && <p className="mb-6 text-transit-error">{tripsError}</p>}
        {!waitingForTrips && !tripsError && trips.length === 0 && (
          <p className="mb-6 rounded-xl border border-transit-outline-variant/40 bg-transit-surface p-6 text-transit-on-surface-variant">
            No trips on {date}
            {busId ? ` for ${busId}` : ''}.
          </p>
        )}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl bg-transit-surface/90 p-6 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-md">
              {selectedTrip ? (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-transit-primary p-2.5 text-transit-on-primary">
                        <Bus className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-transit-on-surface">{selectedTrip.busId}</p>
                        <p className="text-xs text-transit-on-surface-variant">
                          {selectedTrip.routeLabel} · {formatDirection(selectedTrip.direction)}
                        </p>
                      </div>
                    </div>
                    <span className="font-label-caps rounded-full bg-transit-tertiary-fixed px-2.5 py-0.5 text-[11px] tracking-wide text-transit-on-secondary-fixed uppercase">
                      {formatTripStatus(selectedTrip.status)}
                    </span>
                  </div>

                  <div className="my-4 h-px w-full bg-transit-surface-high" />

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                      <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                        Departure
                      </span>
                      <span className="text-lg font-bold text-transit-primary">
                        {formatDeparture(selectedTrip.departureAt)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                      <span className="font-label-caps text-[11px] text-transit-on-surface-variant uppercase">
                        Occupancy
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-transit-tertiary">
                          {selectedTrip.availableCount ?? Math.max(0, selectedTrip.totalSeats - (selectedTrip.bookedCount ?? 0))}
                        </span>
                        <span className="text-sm text-transit-on-surface-variant">
                          / {selectedTrip.totalSeats} Free
                        </span>
                      </div>
                      <span className="text-[11px] text-transit-on-surface-variant">Real-time sync active</span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-1.5 pt-1">
                    <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                      Corridor
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-sm text-transit-on-surface">
                      <span className="rounded bg-transit-surface-container px-2 py-0.5 font-semibold text-transit-primary">
                        {selectedTrip.routeLabel}
                      </span>
                      <span className="text-transit-on-surface-variant">·</span>
                      <span>{formatDirection(selectedTrip.direction)}</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-transit-on-surface-variant">Select a departure to see bus details.</p>
              )}
            </div>

            <div className="flex flex-col gap-4 rounded-xl bg-transit-surface/90 p-6 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-md">
              <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                Seat Map Legend
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low p-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-transit-surface text-[10px] shadow-sm">
                    12
                  </div>
                  <span className="text-xs font-medium text-transit-on-surface">Available</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low p-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-transit-primary text-[10px] text-transit-on-primary shadow-[0_0_12px_rgba(29,78,216,0.5)]">
                    15
                  </div>
                  <span className="text-xs font-medium text-transit-on-surface">Selected</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low p-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-amber-100 text-[10px] font-bold text-amber-900">
                    04
                  </div>
                  <span className="text-xs font-medium text-transit-on-surface">Faculty Reserved</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low p-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded bg-transit-surface-highest text-[10px] text-transit-on-surface-variant/40">
                    --
                  </div>
                  <span className="text-xs font-medium text-transit-on-surface-variant">Booked / Taken</span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 p-4 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-xs font-bold">Faculty Priority Protection</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-amber-800 dark:text-amber-300/90">
                    {teacherSeatsReleased
                      ? `Teacher seats 1–${teacherSeatCount} are open for general booking.`
                      : `Seats 1–${teacherSeatCount} remain reserved for university faculty & staff until ${TEACHER_SEAT_RELEASE_MINUTES} minutes prior to departure.`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="relative flex flex-col items-center rounded-2xl bg-transit-surface/95 p-6 shadow-[0_12px_40px_-6px_rgba(15,23,42,0.08)] backdrop-blur-xl md:p-8">
              {!authLoading && !user && (
                <div className="w-full max-w-md rounded-xl border border-transit-outline-variant/40 bg-transit-surface-low p-5 text-center">
                  <p className="mb-3 text-sm text-transit-on-surface">
                    Sign in as a student or teacher to view seats and book.
                  </p>
                  <Button asChild className="bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container">
                    <Link to="/login" state={{ from: location }}>
                      Sign in to book a seat
                    </Link>
                  </Button>
                </div>
              )}

              {!authLoading && user && !canBook && (
                <p className="text-sm text-transit-on-surface-variant">
                  Seat booking is available to students and teachers.
                </p>
              )}

              {canBook && selectedTrip && (
                <>
                  {seats.length === 0 && !seatsError && (
                    <p className="text-transit-on-surface-variant">
                      {seatsLoading ? 'Loading seats...' : 'No seats on this trip.'}
                    </p>
                  )}
                  {seatsError && <p className="mb-3 text-sm text-transit-error">{seatsError}</p>}
                  {seats.length > 0 && (
                    <SeatMap
                      seats={seats}
                      selectedSeatNo={activeSeatNo}
                      onSelect={selectSeat}
                      disabled={!tripOpen || fineBlocksBooking || Boolean(mySeat)}
                      teacherSeatCount={teacherSeatCount}
                    />
                  )}
                  <p className="mt-4 text-center text-xs text-transit-on-surface-variant">
                    The seat map updates when someone books or a teacher seat opens.
                  </p>
                </>
              )}

              {canBook && !selectedTrip && !waitingForTrips && (
                <p className="text-sm text-transit-on-surface-variant">Select a departure to open the cabin map.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {showActionBar && (
        <div className="fixed right-0 bottom-6 left-0 z-40 px-4">
          <div className="container-page">
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-transit-inverse p-4 text-transit-inverse-on shadow-[0_20px_50px_-10px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:flex-row sm:p-5">
              <div className="flex w-full items-center gap-4 sm:w-auto">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-transit-primary-container text-transit-on-primary shadow-[0_0_16px_rgba(29,78,216,0.4)]">
                  <span className="text-lg font-bold">{activeSeatNo}</span>
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold">Seat #{activeSeatNo}</span>
                    <span className="rounded bg-transit-primary/30 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-transit-secondary-fixed uppercase">
                      {seatTypeLabel(activeSeatNo!, teacherSeatCount)}
                    </span>
                    <span className="font-label-caps text-[11px] text-transit-tertiary-fixed">· Free Booking</span>
                  </div>
                  <p className="text-sm text-transit-inverse-on/55">{bookHint}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleBook}
                disabled={bookDisabled}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-transit-primary px-6 py-3 text-sm font-semibold text-transit-on-primary shadow-[0_4px_24px_rgba(29,78,216,0.45)] transition hover:bg-transit-primary-container hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <QrCode className="h-5 w-5" />
                {submitting
                  ? 'Booking...'
                  : `Confirm Seat #${activeSeatNo} & Generate Boarding Pass`}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmOpen && confirmedSeatNo != null && selectedTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transit-inverse/60 p-4 backdrop-blur-md">
          <div className="page-pop relative flex w-full max-w-md flex-col items-center rounded-2xl bg-transit-surface p-8 text-center shadow-2xl">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setConfirmOpen(false)}
              className="absolute top-4 right-4 rounded-lg p-1 text-transit-on-surface-variant hover:bg-transit-surface-low"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-transit-tertiary/10 text-transit-tertiary">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="mb-1 text-xl font-bold text-transit-on-surface">Seat Confirmed!</h3>
            <p className="mb-6 text-sm text-transit-on-surface-variant">
              Your reservation on <strong className="text-transit-on-surface">{selectedTrip.busId}</strong> is
              booked. Present your booking at boarding.
            </p>
            <div className="mb-6 w-full rounded-xl bg-transit-surface-low p-4 text-left">
              <div className="flex items-center justify-between">
                <span className="font-label-caps text-[11px] text-transit-on-surface-variant">PASSENGER</span>
                <span className="font-label-caps text-[11px] text-transit-on-surface-variant">SEAT NUMBER</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-sm font-semibold text-transit-on-surface">{user?.name ?? 'You'}</span>
                <span className="text-lg font-bold text-transit-primary">#{confirmedSeatNo}</span>
              </div>
              <div className="my-3 h-px bg-transit-surface-high" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-transit-on-surface-variant">
                  {formatDeparture(selectedTrip.departureAt)}
                </span>
                <span className="font-bold text-transit-tertiary">{selectedTrip.routeLabel}</span>
              </div>
              <div className="mx-auto my-3 flex h-28 w-28 items-center justify-center rounded-lg bg-white p-2 shadow-sm">
                <QrCode className="h-16 w-16 text-transit-on-surface" strokeWidth={1.25} />
              </div>
            </div>
            <div className="flex w-full gap-2">
              <Button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
              >
                Done
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link to="/my-bookings">My Bookings</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
