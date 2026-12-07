import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Armchair,
  ArrowRight,
  Bell,
  BellOff,
  Bus,
  Clock,
  Crosshair,
  LogIn,
  MapPin,
  Minus,
  Navigation,
  Network,
  Plus,
  Radar,
  RefreshCw,
  Satellite,
  Search,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { DemoScenarioPanel } from '../components/DemoScenarioPanel';
import { LoadingScreen } from '../components/LoadingScreen';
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

type FleetFilter = 'all' | 'transit' | 'approaching';

const BUS_ACCENTS = ['#1d4ed8', '#00687a', '#ba1a1a', '#004f35'];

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
        stops: update.stops,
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

function etaMinutes(eta: string): number | null {
  const match = eta.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

function isApproaching(bus: TrackingBus) {
  if (bus.status === 'delayed') return true;
  const mins = etaMinutes(bus.eta);
  if (mins != null && mins <= 5) return true;
  if (bus.capacity > 0 && bus.passengers / bus.capacity >= 0.9) return true;
  return false;
}

function occupancyPct(bus: TrackingBus) {
  if (!bus.capacity) return 0;
  return Math.min(100, Math.round((bus.passengers / bus.capacity) * 100));
}

function seatsLeft(bus: TrackingBus) {
  return Math.max(0, bus.capacity - bus.passengers);
}

function occupancyBarClass(pct: number) {
  if (pct >= 90) return 'bg-transit-error';
  if (pct >= 75) return 'bg-transit-primary';
  return 'bg-transit-tertiary';
}

function seatsLabelClass(pct: number) {
  if (pct >= 90) return 'text-transit-error';
  return 'text-transit-tertiary';
}

function routeBadge(route: string) {
  const lower = route.toLowerCase();
  if (lower.includes('dhanmondi')) return 'Express Link 1';
  if (lower.includes('uttara')) return 'North Route 2';
  if (lower.includes('mirpur')) return 'Metro Link 3';
  if (lower.includes('mohakhali') || lower.includes('return')) return 'Return Fleet';
  return 'Corridor Fleet';
}

export function LiveTracking() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const focusBusId = searchParams.get('busId');
  const { user, isAuthenticated, isPortalUser, refreshActivePings } = useAuth();
  const isAdminView = location.pathname.startsWith('/admin/tracking');
  const canNotify = isAuthenticated && isPortalUser;
  const canBookSeat = isPortalBookingRole(user?.role);
  const [buses, setBuses] = useState<TrackingBus[]>([]);
  const [selectedBus, setSelectedBus] = useState<TrackingBus | null>(null);
  const [alertStop, setAlertStop] = useState(ROUTE_3_STOPS[0]);
  const [subscriptions, setSubscriptions] = useState<ArrivalSubscription[]>([]);
  const [subscribing, setSubscribing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fleetFilter, setFleetFilter] = useState<FleetFilter>('all');
  const [query, setQuery] = useState('');
  const [zoomInToken, setZoomInToken] = useState(0);
  const [zoomOutToken, setZoomOutToken] = useState(0);
  const [focusToken, setFocusToken] = useState(0);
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

    if (!isAdminView && !isAuthenticated) {
      return;
    }

    async function loadBuses() {
      try {
        setLoading(true);
        const data = await apiGet<TrackingBus[]>('/buses/active');

        if (!isMounted) {
          return;
        }

        setBuses(data);
        const focused = focusBusId
          ? data.find((bus) => bus.id === focusBusId)
          : undefined;
        setSelectedBus(focused ?? data[0] ?? null);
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
  }, [focusBusId, isAdminView, isAuthenticated]);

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

        return {
          ...current,
          ...update,
          id: updateId,
          coordinates: update.coordinates ?? current.coordinates,
          stops: update.stops ?? current.stops,
        };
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

  const approachingCount = useMemo(() => buses.filter(isApproaching).length, [buses]);
  const transitCount = Math.max(0, buses.length - approachingCount);

  const filteredBuses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buses.filter((bus) => {
      const approaching = isApproaching(bus);
      const matchFilter =
        fleetFilter === 'all' ||
        (fleetFilter === 'approaching' && approaching) ||
        (fleetFilter === 'transit' && !approaching);
      const haystack = `${bus.id} ${bus.route} ${bus.currentLocation} ${bus.nextStop}`.toLowerCase();
      const matchQuery = !q || haystack.includes(q);
      return matchFilter && matchQuery;
    });
  }, [buses, fleetFilter, query]);

  const alertStopOptions = useMemo(() => {
    const fromLive = selectedBus?.stops?.filter(Boolean) ?? [];
    if (fromLive.length > 0) {
      return fromLive;
    }

    const stops = [...ROUTE_3_STOPS];
    for (const name of [selectedBus?.nextStop, selectedBus?.currentLocation]) {
      if (!name) continue;
      const cleaned = name.replace(/^Near\s+/i, '').trim();
      if (cleaned && !stops.includes(cleaned)) {
        stops.unshift(cleaned);
      }
    }
    return stops;
  }, [selectedBus]);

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

  function handleBookSeat(busId?: string) {
    const id = busId || selectedBus?.id;
    if (!id) {
      return;
    }

    const bookingSearch = `?busId=${encodeURIComponent(id)}`;
    const bookingTo = `/booking${bookingSearch}`;

    if (!isAuthenticated || !canBookSeat) {
      navigate('/login', {
        state: { from: { pathname: '/booking', search: bookingSearch } },
      });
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
        await refreshActivePings();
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
      await refreshActivePings();
      toast.success(`You will be notified when ${selectedBus.id} arrives at ${alertStop}`, {
        description: arrivalPermissionNote(permission),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to set arrival alert');
    } finally {
      setSubscribing(false);
    }
  }

  if (!isAdminView && !isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: { pathname: location.pathname, search: location.search } }}
      />
    );
  }

  if (loading) {
    return (
      <LoadingScreen
        variant="section"
        label="Loading live bus data…"
        className={isAdminView ? 'bg-transit-bg p-8 text-transit-on-surface' : 'py-16'}
      />
    );
  }

  if (isAdminView && (error || !selectedBus)) {
    return (
      <div className="bg-transit-bg p-8 text-transit-on-surface">
        <p className="mb-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-primary uppercase">
          OPS / LIVE TRACKING
        </p>
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Live Tracking</h1>
        <div className="mb-6">
          <DemoScenarioPanel />
        </div>
        <div className="rounded-xl border border-transit-outline-variant/40 bg-transit-surface p-6">
          <p className="font-mono text-sm text-transit-error">
            {error || 'No active buses with GPS coordinates yet.'}
          </p>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            Seed the database or Depart an admin trip to see live buses on the map (BUS-003 demo always runs). Then refresh.
          </p>
          <button
            type="button"
            className="mt-4 rounded-lg bg-transit-primary px-4 py-2 text-sm font-semibold text-transit-on-primary"
            onClick={() => window.location.reload()}
          >
            Refresh fleet
          </button>
        </div>
      </div>
    );
  }

  if (error || !selectedBus) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center py-16">
        <p className="font-mono text-sm text-transit-error">
          {error || 'No active buses available'}
        </p>
      </div>
    );
  }

  const selectedPct = occupancyPct(selectedBus);
  const selectedSeats = seatsLeft(selectedBus);

  return (
    <div
      className={
        isAdminView
          ? 'bg-transit-bg p-8 text-transit-on-surface'
          : 'relative w-full overflow-hidden bg-transit-bg'
      }
    >
      <div className={isAdminView ? '' : 'container-transit py-9'}>
        <TripStatusBanner className="mb-6" />

        {isAdminView && (
          <div className="mb-6">
            <DemoScenarioPanel />
          </div>
        )}

        <div className={`${isAdminView ? '' : 'page-rise '}mb-9 flex flex-col justify-between gap-6 md:flex-row md:items-end`}>
          <div className="flex max-w-2xl flex-col gap-1">
            {isAdminView ? (
              <p className="mb-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-primary uppercase">
                OPS / LIVE TRACKING
              </p>
            ) : (
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-transit-surface-high px-4 py-1">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed-dim opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-transit-tertiary" />
                </span>
                <span className="font-label-caps uppercase tracking-wider text-transit-on-surface-variant">
                  Dual GPS · RTK Precision Fleet Telemetry
                </span>
              </div>
            )}
            <div className="mt-1 flex items-center gap-2">
              <div className="flex items-center justify-center rounded-xl bg-transit-primary-container p-2.5 text-transit-on-primary shadow-md">
                <Radar className="h-7 w-7" />
              </div>
              <h1
                className={
                  isAdminView
                    ? 'text-3xl font-semibold tracking-tight text-transit-on-surface'
                    : 'text-3xl font-extrabold tracking-tight text-transit-on-surface md:text-[44px] md:leading-[52px]'
                }
              >
                Live Fleet Radar & Telemetry
              </h1>
            </div>
            <p className="text-base text-transit-on-surface-variant">
              Real-time GPS telemetry, cabin occupancy sensors, and AI-predicted corridor arrival timestamps across
              Daffodil Smart City links.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start rounded-xl bg-transit-surface p-2 shadow-sm md:self-auto">
            <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low px-4 py-1">
              <Bus className="h-5 w-5 text-transit-secondary" />
              <div className="flex flex-col">
                <span className="font-label-caps text-[10px] uppercase text-transit-on-surface-variant">
                  Active Corridors
                </span>
                <span className="text-lg leading-none font-semibold text-transit-on-surface">
                  {buses.length} Active
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low px-4 py-1">
              <Network className="h-5 w-5 text-transit-tertiary" />
              <div className="flex flex-col">
                <span className="font-label-caps text-[10px] uppercase text-transit-on-surface-variant">
                  Network Latency
                </span>
                <span className="text-lg leading-none font-semibold text-transit-tertiary">18ms RTK</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`${isAdminView ? '' : 'page-fade '}grid grid-cols-1 items-start gap-6 lg:grid-cols-12`}>
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-col gap-4 rounded-xl bg-transit-surface p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-lg font-semibold text-transit-on-surface">Fleet Roster</span>
                <div className="flex items-center gap-1 rounded-full bg-transit-surface-low p-1">
                  {(
                    [
                      { key: 'all', label: `All (${buses.length})` },
                      { key: 'transit', label: `In Transit (${transitCount})` },
                      { key: 'approaching', label: `Approaching (${approachingCount})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFleetFilter(tab.key)}
                      className={`rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                        fleetFilter === tab.key
                          ? 'bg-transit-primary text-transit-on-primary'
                          : 'text-transit-on-surface-variant hover:text-transit-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-transit-surface-low px-4 py-2.5 text-transit-on-surface-variant">
                <Search className="h-5 w-5" />
                <input
                  className="w-full bg-transparent text-sm text-transit-on-surface placeholder:text-transit-on-surface-variant/70 focus:outline-none"
                  placeholder="Filter by stop, corridor or bus code..."
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
            </div>

            {filteredBuses.length === 0 && (
              <p className="rounded-xl bg-transit-surface p-6 text-center text-sm text-transit-on-surface-variant shadow-sm">
                No buses match this filter.
              </p>
            )}

            {filteredBuses.map((bus, index) => {
              const pct = occupancyPct(bus);
              const left = seatsLeft(bus);
              const approaching = isApproaching(bus);
              const selected = selectedBus.id === bus.id;
              const accent = BUS_ACCENTS[index % BUS_ACCENTS.length];

              return (
                <button
                  key={bus.id}
                  type="button"
                  onClick={() => setSelectedBus(bus)}
                  className={`group relative overflow-hidden rounded-xl bg-transit-surface p-4 text-left transition-all duration-200 ${
                    selected ? 'shadow-md' : 'shadow-sm opacity-90 hover:opacity-100 hover:shadow-md'
                  }`}
                >
                  {selected && <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-transit-primary" />}
                  <div className={`mb-2 flex items-start justify-between gap-2 ${selected ? 'pl-2' : ''}`}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg shadow-sm ${
                          selected
                            ? 'bg-transit-primary-container text-transit-on-primary'
                            : 'bg-transit-surface-high text-transit-on-surface'
                        }`}
                      >
                        <Bus className="h-[22px] w-[22px]" />
                      </div>
                      <div className="flex flex-col">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-lg font-semibold text-transit-on-surface">{bus.id}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-label-caps text-[10px] ${
                              selected
                                ? 'bg-transit-secondary-fixed text-transit-on-secondary-fixed'
                                : 'bg-transit-surface-high text-transit-on-surface-variant'
                            }`}
                          >
                            {routeBadge(bus.route)}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-transit-on-surface">{bus.route}</span>
                      </div>
                    </div>
                    {approaching ? (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-red-800 dark:bg-red-500/15 dark:text-red-300">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-error opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-error" />
                        </span>
                        <span className="font-label-caps text-[11px] font-bold tracking-wider">NEARING STOP</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-transit-surface-high px-2.5 py-1">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed-dim opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-tertiary" />
                        </span>
                        <span className="font-label-caps text-[11px] font-bold tracking-wider text-transit-tertiary">
                          LIVE
                        </span>
                      </div>
                    )}
                  </div>

                  <div className={`mb-2 flex flex-col gap-1 ${selected ? 'pl-2' : ''}`}>
                    <div className="flex items-center justify-between text-sm text-transit-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <MapPin
                          className="h-[18px] w-[18px]"
                          style={{ color: selected ? '#0037b0' : accent }}
                        />
                        <span className="font-medium text-transit-on-surface">{bus.currentLocation}</span>
                      </div>
                      <span className="rounded bg-transit-surface-low px-2 py-0.5 text-xs font-semibold capitalize text-transit-secondary">
                        {bus.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 pl-6 text-sm text-transit-on-surface-variant">
                      <span>Next:</span>
                      <span className="font-semibold text-transit-on-surface">{bus.nextStop}</span>
                      <span className="text-transit-outline-variant">•</span>
                      <span className={approaching ? 'font-semibold text-transit-error' : 'font-medium text-transit-tertiary'}>
                        ETA {bus.eta}
                      </span>
                    </div>
                  </div>

                  <div className={`flex flex-col gap-1.5 pt-1 ${selected ? 'pl-2' : ''}`}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-label-caps text-[11px] tracking-wider text-transit-on-surface-variant uppercase">
                        Occupancy ({pct}%)
                      </span>
                      <span className={`text-xs font-semibold ${seatsLabelClass(pct)}`}>
                        {pct >= 90 ? `Critical: ${left} seats left` : `${left} seats open`}
                      </span>
                    </div>
                    <div className="flex h-2 w-full overflow-hidden rounded-full bg-transit-surface-high">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${occupancyBarClass(pct)}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="relative flex min-h-[440px] flex-col overflow-hidden rounded-2xl border border-transit-outline-variant/40 bg-transit-surface-low text-transit-on-surface shadow-xl">
              <div className="absolute inset-0 z-0">
                <TrackingMap
                  buses={buses}
                  selectedBusId={selectedBus.id}
                  routePath={ROUTE_3_PATH}
                  zoomInToken={zoomInToken}
                  zoomOutToken={zoomOutToken}
                  focusToken={focusToken}
                />
              </div>

              <div className="pointer-events-none relative z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-black/55 via-black/20 to-transparent p-4">
                <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-transit-outline-variant/40 bg-transit-surface/95 px-4 py-1.5 text-transit-on-surface shadow-lg backdrop-blur-md">
                  <span className="h-2.5 w-2.5 rounded-full bg-transit-primary-container" />
                  <div className="flex flex-col">
                    <span className="font-label-caps text-[10px] tracking-wider text-transit-on-surface-variant uppercase">
                      Tracking Focus
                    </span>
                    <span className="text-lg leading-tight font-bold text-transit-primary">
                      {selectedBus.id} ({selectedBus.currentLocation})
                    </span>
                  </div>
                </div>
                <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/10 bg-black/70 px-4 py-1.5 text-sm text-white shadow-md backdrop-blur-md">
                  <span className="text-xs font-semibold">Traffic: Moderate (Flowing)</span>
                  <span className="text-white/50">•</span>
                  <span className="text-xs font-semibold">28°C Clear</span>
                </div>
              </div>

              <div className="pointer-events-none relative z-0 flex-grow" />

              <div className="pointer-events-none relative z-20 flex items-end justify-between bg-gradient-to-t from-black/50 via-black/15 to-transparent p-4">
                <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/70 px-4 py-1.5 text-white backdrop-blur-md">
                  {buses.slice(0, 4).map((bus, index) => (
                    <span key={bus.id} className="flex items-center gap-1 font-label-caps text-[11px]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: BUS_ACCENTS[index % BUS_ACCENTS.length] }}
                      />
                      {bus.id}
                    </span>
                  ))}
                  <span className="flex items-center gap-1 font-label-caps text-[11px]">
                    <span className="h-2 w-2 rounded bg-transit-tertiary" />
                    DSC Campus
                  </span>
                </div>
                <div className="pointer-events-auto flex flex-col gap-1 shadow-md">
                  <button
                    type="button"
                    aria-label="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transit-outline-variant/40 bg-transit-surface text-transit-on-surface transition-colors hover:bg-transit-surface-high"
                    onClick={() => setZoomInToken((n) => n + 1)}
                  >
                    <Plus className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transit-outline-variant/40 bg-transit-surface text-transit-on-surface transition-colors hover:bg-transit-surface-high"
                    onClick={() => setZoomOutToken((n) => n + 1)}
                  >
                    <Minus className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Center selected bus"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-transit-primary-container text-transit-on-primary transition-colors hover:bg-transit-primary"
                    onClick={() => setFocusToken((n) => n + 1)}
                  >
                    <Crosshair className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6 rounded-2xl bg-transit-surface p-6 shadow-md">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center rounded-xl bg-transit-surface-high p-2.5 text-transit-primary">
                    <Radar className="h-6 w-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                      Live Bus Telemetry & Diagnostics
                    </span>
                    <span className="text-xl font-bold text-transit-on-surface">{selectedBus.id} Corridors</span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 rounded-full bg-transit-surface-low px-4 py-1 text-transit-tertiary">
                  <Satellite className="h-4 w-4" />
                  <span className="text-xs font-semibold">Dual GPS Locked (5m accuracy)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                  <div className="flex items-center gap-1.5 text-transit-on-surface-variant">
                    <Navigation className="h-[18px] w-[18px] text-transit-primary" />
                    <span className="font-label-caps text-[11px] uppercase">Current Waypoint</span>
                  </div>
                  <span className="text-lg font-bold text-transit-on-surface">{selectedBus.currentLocation}</span>
                  <span className="text-xs text-transit-on-surface-variant">Live GPS fix</span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                  <div className="flex items-center gap-1.5 text-transit-on-surface-variant">
                    <Clock className="h-[18px] w-[18px] text-transit-tertiary" />
                    <span className="font-label-caps text-[11px] uppercase">Estimated Arrival</span>
                  </div>
                  <span className="text-lg font-bold text-transit-primary">{selectedBus.eta}</span>
                  <span className="text-xs font-medium text-transit-tertiary">
                    {selectedBus.status === 'delayed' ? 'Delayed' : 'On-Time'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                  <div className="flex items-center gap-1.5 text-transit-on-surface-variant">
                    <MapPin className="h-[18px] w-[18px] text-transit-secondary" />
                    <span className="font-label-caps text-[11px] uppercase">Approaching Stop</span>
                  </div>
                  <span className="text-lg font-bold text-transit-on-surface">{selectedBus.nextStop}</span>
                  <span className="text-xs text-transit-on-surface-variant">Next waypoint</span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                  <div className="flex items-center gap-1.5 text-transit-on-surface-variant">
                    <Users className="h-[18px] w-[18px] text-transit-on-surface" />
                    <span className="font-label-caps text-[11px] uppercase">Cabin Occupancy</span>
                  </div>
                  <span className="text-lg font-bold text-transit-on-surface">
                    {selectedBus.passengers} / {selectedBus.capacity}
                  </span>
                  <span className={`text-xs font-medium ${seatsLabelClass(selectedPct)}`}>
                    {selectedSeats} seats left
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1 rounded-xl bg-transit-surface-low p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-transit-on-surface">
                    <Armchair className="h-4 w-4 text-transit-primary" />
                    Seat Availability Heatmap
                  </span>
                  <span className="text-xs font-bold text-transit-on-surface-variant">
                    {selectedPct}% Capacity Claimed
                  </span>
                </div>
                <div className="flex h-3 w-full overflow-hidden rounded-full bg-transit-surface-highest">
                  <motion.div
                    className={`h-full rounded-full ${occupancyBarClass(selectedPct)}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedPct}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1 font-label-caps text-[10px] text-transit-on-surface-variant">
                  <span>Front Driver Deck</span>
                  <span>Reserved Faculty</span>
                  <span className="font-bold text-transit-tertiary">Rear · {selectedSeats} Open</span>
                </div>
              </div>

              {!isAdminView && (
                <div className="flex flex-col gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => handleBookSeat()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-transit-tertiary-container px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-transit-tertiary hover:shadow-lg"
                  >
                    <Armchair className="h-5 w-5" />
                    Instant Seat Reservation on {selectedBus.id}
                    <ArrowRight className="h-[18px] w-[18px]" />
                  </button>

                  <div className="flex flex-col gap-2 rounded-xl bg-transit-surface-container p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-transit-primary" />
                        <span className="text-sm font-bold text-transit-on-surface">Corridor Proximity Alerts</span>
                      </div>
                      <span className="font-label-caps text-[10px] font-semibold tracking-wider text-transit-on-surface-variant uppercase">
                        {canNotify ? 'Sound & Push' : 'Login required'}
                      </span>
                    </div>

                    {canNotify ? (
                      <>
                        <div className="flex flex-col items-center gap-2 sm:flex-row">
                          <select
                            className="w-full cursor-pointer appearance-none rounded-lg bg-transit-surface px-4 py-2.5 text-sm text-transit-on-surface focus:outline-none"
                            value={alertStop}
                            onChange={(event) => setAlertStop(event.target.value)}
                          >
                            {alertStopOptions.map((stop) => (
                              <option key={stop} value={stop}>
                                Notify when bus reaches {stop}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={subscribing}
                            onClick={handleArrivalAlert}
                            className={`flex w-full shrink-0 items-center justify-center gap-1 rounded-lg px-6 py-2.5 text-xs font-semibold text-white transition-colors sm:w-auto ${
                              activeSubscription
                                ? 'bg-transit-surface-highest hover:bg-transit-outline'
                                : 'bg-transit-primary hover:bg-transit-primary-container'
                            }`}
                          >
                            {activeSubscription ? (
                              <>
                                <BellOff className="h-[18px] w-[18px]" />
                                Cancel Ping
                              </>
                            ) : (
                              <>
                                <Bell className="h-[18px] w-[18px]" />
                                {subscribing ? 'Saving...' : 'Set Wakeup Ping'}
                              </>
                            )}
                          </button>
                        </div>
                        {notificationPermission === 'default' && subscriptions.some((item) => !item.notified) && (
                          <button
                            type="button"
                            onClick={enableBrowserAlerts}
                            className="rounded-lg border border-transit-outline-variant px-3 py-2 text-xs font-semibold text-transit-on-surface hover:bg-transit-surface"
                          >
                            Enable sound and browser notifications
                          </button>
                        )}
                        <p className="text-xs text-transit-on-surface-variant">
                          Plays a sound and a browser notification. Keep this tab open.
                        </p>
                      </>
                    ) : (
                      <div className="rounded-xl border border-dashed border-transit-outline-variant/60 bg-transit-surface/80 px-4 py-5 text-center">
                        <p className="text-sm font-semibold text-transit-on-surface">
                          Sign in to get arrival notifications
                        </p>
                          <p className="mt-1 text-xs text-transit-on-surface-variant">
                          Wakeup pings, browser alerts, and the bell feed need a student or teacher account.
                        </p>
                        <Link
                          to="/login"
                          state={{ from: location }}
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-transit-primary px-5 py-2.5 text-xs font-semibold text-transit-on-primary shadow-[0_4px_16px_rgba(29,78,216,0.28)] transition hover:bg-transit-primary-container"
                        >
                          <LogIn className="h-4 w-4" />
                          Login for alerts
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4">
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
            <div>
              <span className="font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                Metropolitan Link Overview
              </span>
              <h2 className="text-xl font-bold text-transit-on-surface">Campus Shuttle Dispatch Telemetry Matrix</h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-transit-on-surface-variant">
              <RefreshCw className="h-[18px] w-[18px] text-transit-tertiary" />
              Auto-refreshed via live GPS socket
            </div>
          </div>

          <div className="w-full overflow-x-auto rounded-xl bg-transit-surface shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-transit-surface-high font-label-caps text-[11px] tracking-wider text-transit-on-surface uppercase">
                <tr>
                  <th className="px-4 py-3">Corridor Bus</th>
                  <th className="px-4 py-3">Designated Route</th>
                  <th className="px-4 py-3">Current Fix</th>
                  <th className="px-4 py-3">Next Stop & ETA</th>
                  <th className="px-4 py-3">Occupancy</th>
                  {!isAdminView && <th className="px-4 py-3 text-right">Quick Dispatch</th>}
                </tr>
              </thead>
              <tbody>
                {buses.map((bus, index) => {
                  const pct = occupancyPct(bus);
                  const accent = BUS_ACCENTS[index % BUS_ACCENTS.length];
                  return (
                    <tr
                      key={bus.id}
                      className={`transition-colors hover:bg-transit-surface-low ${
                        index % 2 === 1 ? 'bg-transit-surface-low/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          className="flex items-center gap-2 font-semibold text-transit-on-surface"
                          onClick={() => setSelectedBus(bus)}
                        >
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                          {bus.id}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-transit-on-surface">{bus.route}</td>
                      <td className="px-4 py-3.5 text-transit-on-surface-variant">{bus.currentLocation}</td>
                      <td className="px-4 py-3.5 text-transit-on-surface">
                        <span className="font-semibold text-transit-primary">{bus.nextStop}</span> · {bus.eta}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold ${pct >= 90 ? 'text-transit-error' : 'text-transit-on-surface'}`}>
                            {bus.passengers}/{bus.capacity}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-transit-surface-high">
                            <div
                              className={`h-full ${occupancyBarClass(pct)}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      {!isAdminView && (
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleBookSeat(bus.id)}
                            className="inline-block rounded-lg bg-transit-surface-high px-3 py-1 text-xs font-semibold text-transit-on-surface transition-colors hover:bg-transit-primary hover:text-transit-on-primary"
                          >
                            Book Seat
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
