import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { MapPin, Bus, Navigation, Clock, Users, Radio, AlertTriangle, Bell, BellOff, Armchair } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../components/ui/button';
import { DemoScenarioPanel } from '../components/DemoScenarioPanel';
import { TrackingMap } from '../components/TrackingMap';
import { TripStatusBanner } from '../components/TripStatusBanner';
import { useAuth } from '../context/AuthContext';
import {
  arrivalPermissionNote,
  requestArrivalNotificationPermission,
  unlockArrivalSound,
} from '../lib/arrivalNotify';
import { apiDelete, apiGet, apiPost } from '../lib/api';
import { isPortalBookingRole } from '../lib/booking';
import { getSocket } from '../lib/socket';
import type { ArrivalAlertEvent, ArrivalSubscription, BusStatusChangeEvent, TrackingBus } from '../lib/types';

const ROUTE_3_PATH: [number, number][] = [
  [23.9167, 90.278],
  [23.895, 90.305],
  [23.838, 90.352],
  [23.8223, 90.3654],
  [23.812, 90.3685],
  [23.7935, 90.371],
];

const ROUTE_3_STOPS = [
  'Ashulia Campus',
  'Birulia',
  'Mirpur-14',
  'Mirpur-12',
  'Mirpur-10',
  'Mirpur-1',
];

function mergeBusUpdate(buses: TrackingBus[], update: Partial<TrackingBus> & { busId?: string }): TrackingBus[] {
  const updateId = update.id || update.busId;

  if (!updateId) {
    return buses;
  }

  const exists = buses.some((bus) => bus.id === updateId);

  if (!exists && update.coordinates) {
    return [
      ...buses,
      {
        id: updateId,
        route: update.route || 'Live route',
        currentLocation: update.currentLocation || 'En route',
        nextStop: update.nextStop || 'Unknown',
        eta: update.eta || 'N/A',
        passengers: update.passengers ?? 0,
        capacity: update.capacity ?? 45,
        status: (update.status as TrackingBus['status']) || 'active',
        coordinates: update.coordinates,
      },
    ];
  }

  if (!exists) {
    return buses;
  }

  return buses.map((bus) =>
    bus.id === updateId
      ? {
          ...bus,
          ...update,
          id: updateId,
          coordinates: update.coordinates ?? bus.coordinates,
        }
      : bus,
  );
}

export function LiveTracking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isPortalUser } = useAuth();
  const isAdminView = location.pathname.startsWith('/admin/tracking');
  const canBookSeat = isPortalBookingRole(user?.role);
  const [buses, setBuses] = useState<TrackingBus[]>([]);
  const [selectedBus, setSelectedBus] = useState<TrackingBus | null>(null);
  const [alertStop, setAlertStop] = useState(ROUTE_3_STOPS[0]);
  const [subscriptions, setSubscriptions] = useState<ArrivalSubscription[]>([]);
  const [subscribing, setSubscribing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(
    () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission),
  );

  const activeSubscription = subscriptions.find(
    (subscription) =>
      subscription.busId === selectedBus?.id &&
      subscription.stopName === alertStop &&
      !subscription.notified,
  );

  useEffect(() => {
    let isMounted = true;

    async function loadBuses() {
      try {
        setLoading(true);
        const data = await apiGet<TrackingBus[]>('/buses/active');

        if (!isMounted) {
          return;
        }

        setBuses(data);
        setSelectedBus(data[0] ?? null);
        setError(null);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load buses');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadBuses();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || isAdminView) {
      setSubscriptions([]);
      return;
    }

    apiGet<ArrivalSubscription[]>('/subscriptions/me', true)
      .then(setSubscriptions)
      .catch(() => {});
  }, [isAuthenticated, isAdminView]);

  useEffect(() => {
    const socket = getSocket();

    const handleArrival = (event: ArrivalAlertEvent) => {
      setSubscriptions((current) =>
        current.map((subscription) =>
          subscription.busId === event.busId && subscription.stopName === event.stopName
            ? { ...subscription, notified: true }
            : subscription,
        ),
      );
    };

    socket.on('arrivalAlert', handleArrival);

    return () => {
      socket.off('arrivalAlert', handleArrival);
    };
  }, []);

  useEffect(() => {
    if (selectedBus?.nextStop) {
      const matchedStop = ROUTE_3_STOPS.find(
        (stop) =>
          selectedBus.nextStop.includes(stop) || stop.includes(selectedBus.nextStop),
      );
      if (matchedStop) {
        setAlertStop(matchedStop);
      }
    }
  }, [selectedBus]);

  useEffect(() => {
    const socket = getSocket();

    const handleLocationUpdate = (update: Partial<TrackingBus> & { busId?: string }) => {
      setBuses((current) => mergeBusUpdate(current, update));
      setSelectedBus((current) => {
        const updateId = update.id || update.busId;
        if (!current || current.id !== updateId) {
          return current;
        }

        return { ...current, ...update, id: updateId, coordinates: update.coordinates ?? current.coordinates };
      });
    };

    const handleStatusChange = (event: BusStatusChangeEvent) => {
      setBuses((current) =>
        mergeBusUpdate(current, {
          busId: event.busId,
          status: event.status as TrackingBus['status'],
        }),
      );

      if (event.status === 'delayed') {
        toast.warning(event.message, {
          icon: <AlertTriangle className="h-4 w-4" />,
        });
      } else {
        toast.success(event.message);
      }
    };

    socket.on('busLocationUpdated', handleLocationUpdate);
    socket.on('busStatusChanged', handleStatusChange);

    return () => {
      socket.off('busLocationUpdated', handleLocationUpdate);
      socket.off('busStatusChanged', handleStatusChange);
    };
  }, []);

  async function enableBrowserAlerts() {
    unlockArrivalSound();
    const permission = await requestArrivalNotificationPermission();
    setNotificationPermission(permission);

    if (permission === 'granted') {
      toast.success('Sound and browser notifications are on', {
        description: 'Keep this tab open to receive them.',
      });
      return;
    }

    toast.warning(arrivalPermissionNote(permission));
  }

  function handleBookSeat() {
    if (!selectedBus) {
      return;
    }

    const bookingTo = `/booking?busId=${encodeURIComponent(selectedBus.id)}`;

    if (!isAuthenticated || !canBookSeat) {
      navigate('/login', { state: { from: { pathname: bookingTo } } });
      return;
    }

    navigate(bookingTo);
  }

  async function handleArrivalAlert() {
    if (!selectedBus) {
      return;
    }

    if (!isAuthenticated || !isPortalUser) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (activeSubscription) {
      try {
        setSubscribing(true);
        await apiDelete(`/subscriptions/${activeSubscription.id}`, true);
        setSubscriptions((current) => current.filter((item) => item.id !== activeSubscription.id));
        toast.success('Arrival alert removed');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to remove alert');
      } finally {
        setSubscribing(false);
      }
      return;
    }

    unlockArrivalSound();
    const permission = await requestArrivalNotificationPermission();
    setNotificationPermission(permission);

    try {
      setSubscribing(true);
      const subscription = await apiPost<ArrivalSubscription>(
        '/subscriptions',
        { busId: selectedBus.id, stopName: alertStop },
        true,
      );
      setSubscriptions((current) => {
        const filtered = current.filter(
          (item) => !(item.busId === subscription.busId && item.stopName === subscription.stopName),
        );
        return [subscription, ...filtered];
      });
      toast.success(`You will be notified when ${selectedBus.id} arrives at ${alertStop}`, {
        description: arrivalPermissionNote(permission),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to set arrival alert');
    } finally {
      setSubscribing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center py-16">
        <p className="text-slate-600">Loading live bus data...</p>
      </div>
    );
  }

  if (error || !selectedBus) {
    return (
      <div className="flex min-h-screen items-center justify-center py-16">
        <p className="text-red-600">{error || 'No active buses available'}</p>
      </div>
    );
  }

  return (
    <div className={isAdminView ? 'p-8' : 'min-h-screen py-16'}>
      <div className={isAdminView ? '' : 'container-page'}>
        <TripStatusBanner className="mb-8" />

        <motion.div
          className="mb-12 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-4 flex items-center justify-center gap-3">
            <Radio className="h-7 w-7 text-emerald-600" />
            <h1 className="text-4xl text-slate-900 md:text-5xl">Live Tracking</h1>
          </div>
          <p className="mx-auto max-w-2xl text-slate-600">
            Track all active buses in real-time and get accurate arrival estimates
          </p>
        </motion.div>

        {isAdminView && (
          <div className="mb-8">
            <DemoScenarioPanel />
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-1">
            <h2 className="mb-4 text-xl text-slate-900">Active Buses</h2>
            {buses.map((bus, index) => (
              <motion.div
                key={bus.id}
                className={`cursor-pointer rounded-xl border p-4 transition-all ${
                  selectedBus.id === bus.id
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 bg-white hover:border-emerald-300'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
                onClick={() => setSelectedBus(bus)}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Bus className="h-5 w-5 text-blue-600" />
                    <span className="text-sm text-slate-600">{bus.id}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div
                      className={`h-2 w-2 animate-pulse rounded-full ${
                        bus.status === 'delayed' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    />
                    <span
                      className={`text-xs capitalize ${
                        bus.status === 'delayed' ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {bus.status === 'delayed' ? 'Delayed' : 'Live'}
                    </span>
                  </div>
                </div>
                <div className="mb-2 text-sm text-slate-800">{bus.route}</div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <MapPin className="h-4 w-4" />
                  <span>{bus.currentLocation}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="space-y-6 lg:col-span-2">
            <motion.div
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
            >
              <div className="relative">
                <TrackingMap
                  buses={buses}
                  selectedBusId={selectedBus.id}
                  routePath={ROUTE_3_PATH}
                />
                <div className="absolute left-4 top-4 z-[1000] rounded-lg bg-white/90 px-4 py-2 shadow-sm">
                  <div className="text-sm text-slate-600">Selected Bus</div>
                  <div className="text-lg">{selectedBus.id}</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="rounded-xl border border-slate-200 bg-white p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
            >
              <h3 className="mb-6 text-xl text-slate-900">Bus Details</h3>

              <div className="mb-6 grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                      <Navigation className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">Current Location</div>
                      <div className="text-lg">{selectedBus.currentLocation}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                      <MapPin className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">Next Stop</div>
                      <div className="text-lg">{selectedBus.nextStop}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                      <Clock className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">ETA</div>
                      <div className="text-lg">{selectedBus.eta}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
                      <Users className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">Occupancy</div>
                      <div className="text-lg">
                        {selectedBus.passengers}/{selectedBus.capacity}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex justify-between text-sm text-slate-600">
                  <span>Seat Availability</span>
                  <span>{selectedBus.capacity - selectedBus.passengers} seats left</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(selectedBus.passengers / selectedBus.capacity) * 100}%`,
                    }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
              </div>

              {!isAdminView && (
                <Button
                  type="button"
                  onClick={handleBookSeat}
                  className="mb-4 w-full bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  <Armchair className="mr-2 h-4 w-4" />
                  Book Seat
                </Button>
              )}

              {!isAdminView && (
                <div className="mb-4">
                  <label className="mb-2 block text-sm text-slate-600">Notify me when bus arrives at</label>
                  <select
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={alertStop}
                    onChange={(event) => setAlertStop(event.target.value)}
                  >
                    {ROUTE_3_STOPS.map((stop) => (
                      <option key={stop} value={stop}>
                        {stop}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!isAdminView && (
                <Button
                  onClick={handleArrivalAlert}
                  disabled={subscribing}
                  className={`w-full ${
                    activeSubscription
                      ? 'bg-slate-700 text-white hover:bg-slate-800'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {activeSubscription ? (
                    <>
                      <BellOff className="mr-2 h-4 w-4" />
                      Cancel Arrival Alert
                    </>
                  ) : (
                    <>
                      <Bell className="mr-2 h-4 w-4" />
                      {subscribing ? 'Saving...' : 'Get Notified on Arrival'}
                    </>
                  )}
                </Button>
              )}

              {!isAdminView && notificationPermission === 'default' && subscriptions.some((item) => !item.notified) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={enableBrowserAlerts}
                  className="mt-2 w-full"
                >
                  Enable sound and browser notifications
                </Button>
              )}

              {!isAdminView && (
                <p className="mt-2 text-xs text-slate-500">
                  Plays a sound and a browser notification. Keep this tab open.
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
