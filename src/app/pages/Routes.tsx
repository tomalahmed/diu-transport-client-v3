import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  Bus,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAuth } from '../context/AuthContext';
import { apiGet } from '../lib/api';
import type { RouteItem } from '../lib/types';

type CorridorKey = 'all' | 'dhanmondi' | 'uttara' | 'mirpur' | 'mohakhali';

type CorridorMeta = {
  key: Exclude<CorridorKey, 'all'>;
  badge: string;
  badgeClass: string;
  accentClass: string;
  progressClass: string;
  progressWidth: string;
  tags: string[];
  latency: string;
  terminal: string;
  express?: boolean;
};

const CORRIDOR_META: Record<number, CorridorMeta> = {
  1: {
    key: 'dhanmondi',
    badge: 'Route 01 • Indigo Shuttle',
    badgeClass: 'bg-transit-primary-container text-transit-on-primary',
    accentClass: 'text-transit-primary-container',
    progressClass: 'bg-transit-primary-container',
    progressWidth: 'w-2/5',
    tags: ['Double Decker & AC'],
    latency: 'Normal Traffic (Green)',
    terminal: 'Terminal Gate 1 • Bay A-04',
  },
  2: {
    key: 'uttara',
    badge: 'Route 02 • Northern Cyan Link',
    badgeClass: 'bg-transit-secondary text-white',
    accentClass: 'text-transit-secondary',
    progressClass: 'bg-transit-secondary',
    progressWidth: 'w-3/5',
    tags: ['Express Highway'],
    latency: 'Fast Moving',
    terminal: 'Terminal Gate 2 • Bay B-01',
    express: true,
  },
  3: {
    key: 'mirpur',
    badge: 'Route 03 • Emerald Birulia Express',
    badgeClass: 'bg-transit-tertiary text-white',
    accentClass: 'text-transit-tertiary',
    progressClass: 'bg-transit-tertiary',
    progressWidth: 'w-1/4',
    tags: ['Shortest Corridor'],
    latency: 'Clear Bridge Route',
    terminal: 'Terminal Gate 1 • Bay C-02',
    express: true,
  },
  4: {
    key: 'mohakhali',
    badge: 'Route 04 • Downtown Metro Link',
    badgeClass: 'bg-[#004e5c] text-white',
    accentClass: 'text-transit-primary-container',
    progressClass: 'bg-[#004e5c]',
    progressWidth: 'w-1/2',
    tags: ['Major Arterial'],
    latency: 'Moderate (Farmgate Signal)',
    terminal: 'Terminal Gate 1 • Bay A-02',
  },
};

function corridorFor(route: RouteItem): CorridorMeta {
  if (CORRIDOR_META[route.id]) return CORRIDOR_META[route.id];
  const name = route.name.toLowerCase();
  if (name.includes('uttara')) return CORRIDOR_META[2];
  if (name.includes('mirpur')) return CORRIDOR_META[3];
  if (name.includes('mohakhali')) return CORRIDOR_META[4];
  return CORRIDOR_META[1];
}

function displayTitle(route: RouteItem) {
  return route.name.replace(/^Route\s+\d+:\s*/i, '');
}

export function Routes() {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canLiveTrack = isAuthenticated && isPortalUser;
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CorridorKey>('all');
  const [expressOnly, setExpressOnly] = useState(false);
  const [stopModalOpen, setStopModalOpen] = useState(false);
  const [submittingStop, setSubmittingStop] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadRoutes() {
      try {
        setLoading(true);
        const data = await apiGet<RouteItem[]>('/routes');
        if (!mounted) return;
        setRoutes(data);
        setError(null);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load routes');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadRoutes();
    return () => {
      mounted = false;
    };
  }, []);

  const fleetActive = useMemo(
    () => routes.reduce((sum, route) => sum + (route.activeBuses || 0), 0),
    [routes],
  );

  const avgFrequency = useMemo(() => {
    const mins = routes
      .map((route) => Number.parseInt(String(route.frequencyShort || route.frequency), 10))
      .filter((n) => !Number.isNaN(n));
    if (!mins.length) return 18;
    return Math.round(mins.reduce((a, b) => a + b, 0) / mins.length);
  }, [routes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return routes.filter((route) => {
      const meta = corridorFor(route);
      const matchFilter = filter === 'all' || meta.key === filter;
      const matchExpress = !expressOnly || Boolean(meta.express);
      const haystack = `${route.name} ${route.stops.join(' ')} ${route.routeId}`.toLowerCase();
      const matchQuery = !q || haystack.includes(q);
      return matchFilter && matchExpress && matchQuery;
    });
  }, [routes, filter, expressOnly, query]);

  const filterTabs: { key: CorridorKey; label: string }[] = [
    { key: 'all', label: `All Corridors (${routes.length || 4})` },
    { key: 'dhanmondi', label: 'Dhanmondi' },
    { key: 'uttara', label: 'Uttara' },
    { key: 'mirpur', label: 'Mirpur' },
    { key: 'mohakhali', label: 'Mohakhali' },
  ];

  async function submitStopSuggestion() {
    setSubmittingStop(true);
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    setSubmittingStop(false);
    setStopModalOpen(false);
  }

  return (
    <div className="relative overflow-hidden bg-transit-bg">
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[450px] w-[850px] -translate-x-1/2 rounded-full bg-transit-primary-container/10 blur-[140px]" />
      <div className="pointer-events-none absolute top-[520px] -right-32 -z-10 h-[500px] w-[500px] rounded-full bg-transit-secondary-container/15 blur-[160px]" />
      <div className="pointer-events-none absolute top-[1100px] -left-32 -z-10 h-[550px] w-[550px] rounded-full bg-transit-tertiary-container/10 blur-[180px]" />

      <div className="container-transit pt-9 pb-6">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-3xl flex-col gap-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-transit-surface-high/80 px-4 py-1 text-transit-primary shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed-dim opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-tertiary" />
              </span>
              <span className="font-label-caps uppercase tracking-wider text-transit-primary">
                Ashulia Express Transit Network
              </span>
              <span className="text-transit-outline-variant">•</span>
              <span className="text-xs font-semibold tracking-wide text-transit-on-surface-variant">
                Real-Time Fleet Grid
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-transit-on-surface sm:text-4xl lg:text-[44px] lg:leading-[52px]">
              Explore Campus <span className="text-transit-primary-container">Routes</span>
            </h1>
            <p className="max-w-2xl text-base text-transit-on-surface-variant">
              High-frequency arterial bus shuttles connecting Daffodil Smart City with major metropolitan
              zones across Dhaka. Instant telemetry, stop-by-stop progression, and automated dispatch.
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2 rounded-2xl bg-transit-surface/80 p-2 shadow-lg backdrop-blur-xl">
            <div className="flex flex-col rounded-xl bg-transit-surface-low px-4 py-2">
              <span className="font-label-caps uppercase text-transit-on-surface-variant">Fleet In Motion</span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-transit-primary">{fleetActive || 14}</span>
                <span className="text-xs font-semibold text-transit-tertiary">Active</span>
              </div>
            </div>
            <div className="flex flex-col rounded-xl bg-transit-surface-low px-4 py-2">
              <span className="font-label-caps uppercase text-transit-on-surface-variant">Avg Frequency</span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-transit-on-surface">{avgFrequency}</span>
                <span className="text-xs text-transit-on-surface-variant">mins</span>
              </div>
            </div>
            <div className="flex flex-col rounded-xl bg-transit-surface-low px-4 py-2">
              <span className="font-label-caps uppercase text-transit-on-surface-variant">Network Punctuality</span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-2xl font-bold text-transit-secondary">98.4%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 flex w-full flex-col items-stretch justify-between gap-4 rounded-2xl bg-transit-surface/90 p-3 shadow-xl backdrop-blur-2xl md:p-4 xl:flex-row xl:items-center">
          <div className="relative min-w-[280px] flex-1">
            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-transit-on-surface-variant" />
            <input
              className="w-full rounded-xl bg-transit-surface-low py-3 pr-4 pl-12 text-sm text-transit-on-surface placeholder:text-transit-on-surface-variant/70 transition-all focus:bg-transit-surface focus:shadow-[0_0_0_2px_var(--transit-primary-container)] focus:outline-none"
              placeholder="Search by stop name, sector, or route ID (e.g., Mirpur-10, Kalyanpur)..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto rounded-xl bg-transit-surface-low p-1">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all ${
                  filter === tab.key
                    ? 'bg-transit-primary text-transit-on-primary shadow-sm'
                    : 'text-transit-on-surface-variant hover:bg-transit-surface-high hover:text-transit-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-2 select-none">
              <input
                className="peer sr-only"
                type="checkbox"
                checked={expressOnly}
                onChange={(event) => setExpressOnly(event.target.checked)}
              />
              <span className="relative h-6 w-10 rounded-full bg-transit-surface-highest transition-colors peer-checked:bg-transit-primary-container after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full" />
              <span className="text-xs font-semibold text-transit-on-surface-variant">Express Only</span>
            </label>
            <div className="hidden items-center gap-1 rounded-lg bg-transit-tertiary-container/15 px-2 py-1.5 font-label-caps uppercase tracking-wider text-transit-tertiary sm:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-transit-tertiary" />
              GPS Sync On
            </div>
          </div>
        </div>
      </div>

      <div className="container-transit mb-14 flex flex-col gap-6">
        {loading && <LoadingScreen variant="section" label="Loading routes…" />}
        {error && <p className="text-center text-transit-error">{error}</p>}

        {!loading && !error && filtered.length === 0 && (
          <p className="rounded-2xl bg-transit-surface p-8 text-center text-transit-on-surface-variant shadow-md">
            No corridors match this search.
          </p>
        )}

        {filtered.map((route, index) => {
          const meta = corridorFor(route);
          const liveCount = route.activeBuses ?? 0;

          return (
            <motion.article
              key={route.routeId || route.id}
              className="group relative flex flex-col gap-6 rounded-3xl bg-transit-surface/85 p-6 shadow-xl backdrop-blur-xl transition-all duration-300 hover:shadow-2xl sm:p-9"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-4 py-1 font-label-caps uppercase tracking-wider shadow-sm ${meta.badgeClass}`}
                  >
                    {meta.badge}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-transit-tertiary-container/15 px-2.5 py-0.5 font-label-caps text-transit-tertiary">
                    <span className="h-2 w-2 animate-ping rounded-full bg-transit-tertiary" />
                    {liveCount} Buses Live
                  </span>
                  {meta.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-transit-surface-high px-2.5 py-0.5 font-label-caps uppercase text-transit-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="text-transit-on-surface-variant">Corridor Latency:</span>
                  <span className="text-transit-tertiary">{meta.latency}</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <h2 className="text-2xl font-bold tracking-tight text-transit-on-surface transition-colors group-hover:text-transit-primary">
                    {displayTitle(route)
                      .split('↔')
                      .map((part, i, arr) => (
                        <span key={part}>
                          {part.trim()}
                          {i < arr.length - 1 && (
                            <span className={`mx-1 ${meta.accentClass}`}>↔</span>
                          )}
                        </span>
                      ))}
                  </h2>
                  <span className="text-xs font-medium text-transit-on-surface-variant">{meta.terminal}</span>
                </div>

                <div className="w-full overflow-x-auto py-2">
                  <div className="relative flex min-w-[720px] items-center justify-between px-2">
                    <div className="absolute top-1/2 right-6 left-6 -z-0 h-1 -translate-y-1/2 rounded-full bg-transit-surface-highest" />
                    <div
                      className={`absolute top-1/2 left-6 -z-0 h-1 -translate-y-1/2 rounded-full ${meta.progressClass} ${meta.progressWidth}`}
                    />
                    {route.stops.map((stop, stopIndex) => {
                      const isFirst = stopIndex === 0;
                      const isLast = stopIndex === route.stops.length - 1;
                      const progressed =
                        stopIndex / Math.max(route.stops.length - 1, 1) <=
                        (meta.progressWidth === 'w-2/5'
                          ? 0.4
                          : meta.progressWidth === 'w-3/5'
                            ? 0.6
                            : meta.progressWidth === 'w-1/4'
                              ? 0.25
                              : 0.5);

                      return (
                        <div key={`${route.id}-${stop}`} className="relative z-10 flex flex-col items-center gap-1">
                          <div
                            className={`flex items-center justify-center rounded-full ${
                              isFirst || isLast ? 'h-8 w-8' : progressed ? 'h-7 w-7' : 'h-6 w-6'
                            } ${
                              progressed || isFirst
                                ? `${meta.progressClass} text-white shadow-sm`
                                : 'bg-transit-surface-highest text-transit-on-surface-variant'
                            }`}
                          >
                            {isFirst ? (
                              <GraduationCap className="h-4 w-4" />
                            ) : isLast ? (
                              <MapPin className="h-4 w-4" />
                            ) : progressed && stopIndex === Math.floor(route.stops.length * 0.35) ? (
                              <Bus className="h-3.5 w-3.5" />
                            ) : (
                              <span className="h-2 w-2 rounded-full bg-current opacity-80" />
                            )}
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              isFirst ? meta.accentClass : 'text-transit-on-surface'
                            }`}
                          >
                            {stop}
                          </span>
                          <span className="text-[11px] text-transit-on-surface-variant">
                            {isFirst ? 'Start' : isLast ? 'Drop Zone' : 'Waypoint'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-2xl bg-transit-surface-low/60 p-4 md:flex-row md:items-center">
                <div className="grid grid-cols-3 items-center gap-4 sm:flex sm:gap-9">
                  <div className="flex items-center gap-1">
                    <Clock className="h-5 w-5 text-transit-primary" />
                    <div className="flex flex-col">
                      <span className="font-label-caps uppercase text-transit-on-surface-variant">Transit Time</span>
                      <span className="text-sm font-bold text-transit-on-surface">{route.duration}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <RefreshCw className="h-5 w-5 text-transit-secondary" />
                    <div className="flex flex-col">
                      <span className="font-label-caps uppercase text-transit-on-surface-variant">Frequency</span>
                      <span className="text-sm font-bold text-transit-on-surface">{route.frequency}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Bus className="h-5 w-5 text-transit-tertiary" />
                    <div className="flex flex-col">
                      <span className="font-label-caps uppercase text-transit-on-surface-variant">Available Seats</span>
                      <span className="text-sm font-bold text-transit-on-surface">{route.capacity}</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to="/schedule"
                    className="rounded-xl bg-transit-surface-high px-4 py-2.5 text-sm font-semibold text-transit-on-surface transition-colors hover:bg-transit-surface-highest"
                  >
                    View Schedule
                  </Link>
                  <Link
                    to={canLiveTrack ? '/tracking' : '/login'}
                    state={canLiveTrack ? undefined : { from: { pathname: '/tracking' } }}
                    className="inline-flex items-center gap-1 rounded-xl bg-transit-primary px-6 py-2.5 text-sm font-semibold text-transit-on-primary shadow-[0_4px_20px_rgba(29,78,216,0.35)] transition hover:bg-transit-primary-container"
                  >
                    <Navigation className="h-[18px] w-[18px]" />
                    {canLiveTrack ? 'Track Live' : 'Sign in to Track'}
                  </Link>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <div className="container-transit mb-14">
        <div className="relative overflow-hidden rounded-3xl bg-transit-surface-high/90 p-6 shadow-xl backdrop-blur-2xl sm:p-14">
          <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-transit-primary/10 blur-3xl" />
          <div className="relative z-10 flex flex-col items-center justify-between gap-9 lg:flex-row">
            <div className="flex max-w-2xl flex-col gap-3 text-center lg:text-left">
              <div className="mx-auto inline-flex w-fit items-center gap-1 rounded-full bg-transit-surface-highest px-2 py-1 font-label-caps uppercase text-transit-primary lg:mx-0">
                Transit Advisory & Operations
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-transit-on-surface">
                Need help selecting your commuter corridor?
              </h3>
              <p className="text-sm text-transit-on-surface-variant">
                Our route planners monitor student demand constantly. For schedule inquiries, designated pickup
                points, or requesting a seasonal campus shuttle route, reach our dispatch team anytime.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 lg:justify-start">
                <a
                  href="mailto:transport@diu.edu.bd"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-transit-primary hover:underline"
                >
                  <Mail className="h-[18px] w-[18px]" />
                  transport@diu.edu.bd
                </a>
                <span className="text-transit-outline-variant">•</span>
                <a
                  href="tel:+8801234567890"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-transit-secondary hover:underline"
                >
                  <Phone className="h-[18px] w-[18px]" />
                  +880 1234-567890 (Ext: 440)
                </a>
              </div>
            </div>
            <div className="flex w-full shrink-0 flex-col items-center gap-2 sm:w-auto sm:flex-row">
              <button
                type="button"
                onClick={() => setStopModalOpen(true)}
                className="flex w-full items-center justify-center gap-1 rounded-xl bg-transit-surface px-6 py-3 text-sm font-semibold text-transit-on-surface shadow-md transition hover:bg-transit-bg sm:w-auto"
              >
                <Plus className="h-5 w-5" />
                Request New Stop
              </button>
              <Link
                to="/booking"
                className="flex w-full items-center justify-center gap-1 rounded-xl bg-transit-primary px-9 py-3 text-sm font-semibold text-transit-on-primary shadow-[0_4px_20px_rgba(29,78,216,0.35)] transition hover:bg-transit-primary-container sm:w-auto"
              >
                Reserve a Seat
              </Link>
            </div>
          </div>
        </div>
      </div>

      {stopModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-transit-on-surface/40 p-4 backdrop-blur-md">
          <div className="flex w-full max-w-lg flex-col gap-4 rounded-3xl bg-transit-surface p-9 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-transit-primary-container text-transit-on-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-transit-on-surface">Request New Bus Stop</h4>
                  <p className="text-xs text-transit-on-surface-variant">
                    Submit a landmark suggestion to Transport Board
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="rounded-full p-1 text-transit-on-surface-variant hover:bg-transit-surface-high"
                onClick={() => setStopModalOpen(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="font-label-caps mb-1 block uppercase text-transit-on-surface-variant">
                  Target Corridor
                </label>
                <select className="w-full rounded-xl bg-transit-surface-low px-4 py-2.5 text-sm text-transit-on-surface focus:outline-none">
                  {routes.map((route) => (
                    <option key={route.id}>{route.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-label-caps mb-1 block uppercase text-transit-on-surface-variant">
                  Proposed Stop Name / Landmark
                </label>
                <input
                  className="w-full rounded-xl bg-transit-surface-low px-4 py-2.5 text-sm text-transit-on-surface focus:outline-none"
                  placeholder="e.g. Asad Gate, Gabtoli Footover"
                  type="text"
                />
              </div>
              <div>
                <label className="font-label-caps mb-1 block uppercase text-transit-on-surface-variant">
                  Estimated Daily Commuters
                </label>
                <input
                  className="w-full rounded-xl bg-transit-surface-low px-4 py-2.5 text-sm text-transit-on-surface focus:outline-none"
                  placeholder="e.g. 15 students"
                  type="number"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-transit-on-surface-variant hover:bg-transit-surface-low"
                onClick={() => setStopModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-xl bg-transit-primary px-6 py-2 text-sm font-semibold text-transit-on-primary shadow-md transition hover:bg-transit-primary-container disabled:opacity-70"
                disabled={submittingStop}
                onClick={submitStopSuggestion}
              >
                {submittingStop ? 'Submitted!' : 'Submit Suggestion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
