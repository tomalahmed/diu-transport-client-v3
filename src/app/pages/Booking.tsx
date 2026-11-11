import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { Armchair, Bus, Calendar, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { SeatMap } from '../components/SeatMap';
import { Button } from '../components/ui/button';
import { UnpaidFineBanner } from '../components/UnpaidFineBanner';
import { useAuth } from '../context/AuthContext';
import { ApiError, apiGet, apiPost } from '../lib/api';
import {
  TEACHER_SEAT_RELEASE_MINUTES,
  formatDeparture,
  formatDirection,
  formatTripStatus,
  isBookableTripStatus,
  isIsoDate,
  isPortalBookingRole,
  todayIsoDate,
} from '../lib/booking';
import { getSocket, joinTrip, leaveTrip } from '../lib/socket';
import type { SeatsUpdatedEvent, SeatCell, TripSeatsResponse, TripSummary } from '../lib/types';
import { useMyFines } from '../lib/useMyFines';

export function Booking() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const canBook = isPortalBookingRole(user?.role);
  const isStudent = user?.role === 'student';

  const busId = (searchParams.get('busId') || '').trim();
  const rawDate = searchParams.get('date') || '';
  const date = isIsoDate(rawDate) ? rawDate : todayIsoDate();

  const tripQueryKey = `${date}|${busId}`;
  const [tripData, setTripData] = useState<{ key: string; trips: TripSummary[] } | null>(null);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState<string | null>(null);
  const tripsMatchQuery = tripData?.key === tripQueryKey;
  const trips = tripsMatchQuery ? tripData.trips : [];
  const waitingForTrips = !tripsMatchQuery || tripsLoading;
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);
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

  const fines = useMyFines(canBook);
  const fineBlocksBooking = isStudent && fines.unpaidTotal > 0;

  const selectedTrip = trips.find((trip) => trip.id === selectedTripId) ?? null;
  const seats = seatData?.tripId === selectedTripId ? seatData.seats : [];
  const teacherSeatsReleased =
    seatData?.tripId === selectedTripId
      ? seatData.teacherSeatsReleased
      : Boolean(selectedTrip?.teacherSeatsReleased);
  const activeSeatNo = selectedSeatTripId === selectedTripId ? selectedSeatNo : null;
  const mySeat = seats.find((seat) => seat.state === 'mine') ?? null;
  const tripOpen = selectedTrip ? isBookableTripStatus(selectedTrip.status) : false;

  function setDate(nextDate: string) {
    const params = new URLSearchParams(searchParams);
    params.set('date', nextDate);
    setSearchParams(params, { replace: true });
  }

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
        setTripData({ key: tripQueryKey, trips: data });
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
    if (trips.length === 0) {
      setSelectedTripId(null);
      return;
    }

    setSelectedTripId((current) => {
      if (current && trips.some((trip) => trip.id === current)) {
        return current;
      }
      const preferred = trips.find((trip) => isBookableTripStatus(trip.status)) ?? trips[0];
      return preferred.id;
    });
  }, [trips]);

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

  let bookHint = 'Select an available seat, then book it.';
  if (fineBlocksBooking) {
    bookHint = 'Clear the unpaid fine with an admin before booking again.';
  } else if (mySeat) {
    bookHint = `You already have seat ${mySeat.seatNo} on this trip.`;
  } else if (selectedTrip && !tripOpen) {
    bookHint = `This trip is ${formatTripStatus(selectedTrip.status).toLowerCase()}. Booking is open while a trip is scheduled or boarding.`;
  } else if (activeSeatNo != null) {
    bookHint = `Seat ${activeSeatNo} will be reserved for you.`;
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
          <h1 className="text-4xl text-slate-900 md:text-5xl">Book a seat</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Choose a trip and reserve a seat. Reservations are free and confirm immediately.
          </p>
          {canBook && (
            <Link to="/my-bookings" className="mt-3 inline-block text-sm text-blue-700 hover:underline">
              View my bookings
            </Link>
          )}
        </motion.div>

        {canBook && (
          <div className="mb-6">
            <UnpaidFineBanner unpaidTotal={fines.unpaidTotal} unpaidCount={fines.unpaidCount} />
          </div>
        )}

        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between">
          <label className="block text-sm text-slate-700">
            <span className="mb-2 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-700" />
              Travel date
            </span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          {busId && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-900">
              <Bus className="h-4 w-4" />
              <span>Showing trips for {busId}</span>
              <button type="button" onClick={clearBusFilter} className="font-medium text-blue-700 underline">
                Show all buses
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          <section className="lg:col-span-2">
            <h2 className="mb-4 text-xl text-slate-900">Trips</h2>
            {waitingForTrips && trips.length === 0 && <p className="text-slate-600">Loading trips...</p>}
            {!waitingForTrips && tripsError && <p className="text-red-600">{tripsError}</p>}
            {!waitingForTrips && !tripsError && trips.length === 0 && (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                No trips on {date}
                {busId ? ` for ${busId}` : ''}.
              </p>
            )}
            <div className="space-y-3">
              {trips.map((trip) => {
                const selected = trip.id === selectedTripId;
                return (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => setSelectedTripId(trip.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-slate-900">
                          <Bus className="h-4 w-4 text-blue-700" />
                          <span className="font-medium">{trip.busId}</span>
                          <span className="text-sm text-slate-500">{formatDirection(trip.direction)}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-700">{trip.routeLabel}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                        {formatTripStatus(trip.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDeparture(trip.departureAt)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Armchair className="h-4 w-4" />
                        {trip.availableCount ?? 0} of {trip.totalSeats} free
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
            <h2 className="mb-1 text-xl text-slate-900">Seat map</h2>
            {selectedTrip ? (
              <p className="mb-4 text-sm text-slate-600">
                {selectedTrip.busId} · {selectedTrip.routeLabel} · {formatDirection(selectedTrip.direction)} ·{' '}
                {formatDeparture(selectedTrip.departureAt)}
              </p>
            ) : (
              <p className="mb-4 text-sm text-slate-600">Select a trip to see its seats.</p>
            )}

            {authLoading && <p className="text-slate-600">Checking your session...</p>}

            {!authLoading && !user && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-sm text-slate-700">Sign in as a student or teacher to view seats and book.</p>
                <Button asChild className="bg-blue-700 text-white hover:bg-blue-800">
                  <Link to="/login" state={{ from: location }}>
                    Sign in to book a seat
                  </Link>
                </Button>
              </div>
            )}

            {!authLoading && user && !canBook && (
              <p className="text-sm text-slate-600">Seat booking is available to students and teachers.</p>
            )}

            {canBook && selectedTrip && (
              <>
                {seats.length === 0 && !seatsError && (
                  <p className="text-slate-600">{seatsLoading ? 'Loading seats...' : 'No seats on this trip.'}</p>
                )}
                {seatsError && <p className="mb-3 text-sm text-red-600">{seatsError}</p>}
                {seats.length > 0 && (
                  <SeatMap
                    seats={seats}
                    selectedSeatNo={activeSeatNo}
                    onSelect={selectSeat}
                    disabled={!tripOpen || fineBlocksBooking || Boolean(mySeat)}
                  />
                )}

                <p className="mt-4 text-sm text-slate-600">
                  {teacherSeatsReleased
                    ? `Teacher seats 1–${selectedTrip.teacherSeatCount} are open.`
                    : `Seats 1–${selectedTrip.teacherSeatCount} stay reserved for teachers until ${TEACHER_SEAT_RELEASE_MINUTES} minutes before departure.`}
                </p>
                <p className="mt-1 text-xs text-slate-500">The seat map updates when someone books or a teacher seat opens.</p>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    onClick={handleBook}
                    disabled={bookDisabled}
                    className="bg-blue-700 text-white hover:bg-blue-800"
                  >
                    {submitting ? 'Booking...' : 'Book seat'}
                  </Button>
                  <p className="mt-2 text-sm text-slate-600">{bookHint}</p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
