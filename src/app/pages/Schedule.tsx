import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Bus,
  Calendar,
  CalendarDays,
  CircleDot,
  Clock,
  Download,
  ExternalLink,
  Gauge,
  IdCard,
  Info,
  MapPin,
  Radar,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAuth } from '../context/AuthContext';
import { apiGet } from '../lib/api';
import type { ScheduleItem } from '../lib/types';

type DayTab = 'weekday' | 'weekend';
type RouteFilter = 'all' | 'route-1' | 'route-2' | 'route-3' | 'route-4';
type LiveStatus = 'on_time' | 'boarding' | 'scheduled';

const ROUTE_META: Record<
  string,
  { code: string; subtitle: string; iconClass: string; timeClass: string; freqClass: string }
> = {
  'route-1': {
    code: 'Route 1',
    subtitle: 'Metro Express',
    iconClass: 'bg-transit-primary-container/10 text-transit-primary-container',
    timeClass: 'text-transit-primary',
    freqClass: 'bg-transit-surface-highest text-transit-primary',
  },
  'route-2': {
    code: 'Route 2',
    subtitle: 'North Corridors',
    iconClass: 'bg-transit-secondary-container/20 text-transit-secondary',
    timeClass: 'text-transit-secondary',
    freqClass: 'bg-transit-secondary-fixed/40 text-transit-on-secondary-fixed',
  },
  'route-3': {
    code: 'Route 3',
    subtitle: 'Mirpur Shuttle',
    iconClass: 'bg-transit-tertiary/10 text-transit-tertiary',
    timeClass: 'text-transit-tertiary',
    freqClass: 'bg-transit-surface-highest text-transit-primary',
  },
  'route-4': {
    code: 'Route 4',
    subtitle: 'Central Link',
    iconClass: 'bg-transit-primary-container/10 text-transit-primary-container',
    timeClass: 'text-transit-primary',
    freqClass: 'bg-transit-surface-highest text-transit-primary',
  },
};

const ROUTE_FILTERS: { key: RouteFilter; label: string }[] = [
  { key: 'all', label: 'All Routes' },
  { key: 'route-1', label: 'Route 1 (Dhanmondi)' },
  { key: 'route-2', label: 'Route 2 (Uttara)' },
  { key: 'route-3', label: 'Route 3 (Mirpur)' },
  { key: 'route-4', label: 'Route 4 (Mohakhali)' },
];

function inferRouteId(item: ScheduleItem): string {
  if (item.routeId) return item.routeId;
  const match = item.route.match(/route\s*(\d)/i);
  return match ? `route-${match[1]}` : 'route-1';
}

function routeMeta(item: ScheduleItem) {
  return ROUTE_META[inferRouteId(item)] || ROUTE_META['route-1'];
}

function parseDepartureMinutes(value: string): number | null {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function liveStatusFor(item: ScheduleItem, index: number, nowMinutes: number): LiveStatus {
  const dep = parseDepartureMinutes(item.departure);
  if (dep == null) {
    if (index % 5 === 1) return 'boarding';
    if (index > 4) return 'scheduled';
    return 'on_time';
  }
  const delta = dep - nowMinutes;
  if (delta >= 0 && delta <= 20) return 'boarding';
  if (delta > 20 && delta <= 90) return 'on_time';
  return 'scheduled';
}

function statusBadge(status: LiveStatus) {
  if (status === 'on_time') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-transit-tertiary/10 px-2 py-1 font-label-caps uppercase text-transit-tertiary">
        <span className="h-1.5 w-1.5 rounded-full bg-transit-tertiary" />
        On Time
      </span>
    );
  }
  if (status === 'boarding') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 font-label-caps uppercase text-amber-900">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
        Boarding Soon
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-transit-surface-container px-2 py-1 font-label-caps uppercase text-transit-on-surface-variant">
      <span className="h-1.5 w-1.5 rounded-full bg-transit-outline" />
      Scheduled
    </span>
  );
}

export function Schedule() {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canLiveTrack = isAuthenticated && isPortalUser;
  const [activeTab, setActiveTab] = useState<DayTab>('weekday');
  const [routeFilter, setRouteFilter] = useState<RouteFilter>('all');
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  useEffect(() => {
    let mounted = true;

    async function loadSchedules() {
      try {
        setLoading(true);
        const data = await apiGet<ScheduleItem[]>(`/schedules?dayType=${activeTab}`);
        if (!mounted) return;
        setSchedules(data);
        setError(null);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load schedules');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSchedules();
    return () => {
      mounted = false;
    };
  }, [activeTab]);

  const filtered = useMemo(() => {
    if (routeFilter === 'all') return schedules;
    return schedules.filter((item) => inferRouteId(item) === routeFilter);
  }, [schedules, routeFilter]);

  return (
    <div className="relative w-full overflow-hidden bg-transit-bg">
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[400px] w-[900px] -translate-x-1/2 bg-gradient-to-b from-transit-primary-fixed/30 via-transit-secondary-fixed/20 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute top-96 right-10 -z-10 h-[350px] w-[450px] bg-transit-tertiary-fixed/15 blur-3xl" />
      <div className="pointer-events-none absolute top-[680px] left-12 -z-10 h-[350px] w-[500px] bg-transit-primary/10 blur-3xl" />

      <div className="container-transit flex flex-col gap-9 py-9">
        <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex max-w-2xl flex-col gap-1">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-transit-surface-high px-4 py-1">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-tertiary-fixed" />
              </span>
              <span className="font-label-caps uppercase tracking-wider text-transit-on-surface-variant">
                Sync: Live Telemetry Active
              </span>
              <span className="text-transit-outline-variant">•</span>
              <span className="font-label-caps uppercase text-transit-primary">Summer Semester 2025</span>
            </div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-transit-on-surface sm:text-4xl lg:text-[44px] lg:leading-[52px]">
              Campus Transit Master Schedule
            </h1>
            <p className="text-base text-transit-on-surface-variant">
              Accurate departure timetables, peak hour express lines, and weekend shuttle schedules connecting
              Daffodil Smart City corridors.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-2xl bg-transit-surface/80 p-2 shadow-sm backdrop-blur-md">
            <div className="flex flex-col px-4 py-1">
              <span className="font-label-caps uppercase text-transit-on-surface-variant">Current Fleet</span>
              <span className="text-lg font-bold text-transit-primary">42 Buses</span>
            </div>
            <div className="h-8 w-px bg-transit-surface-high" />
            <div className="flex flex-col px-4 py-1">
              <span className="font-label-caps uppercase text-transit-on-surface-variant">On-Time Index</span>
              <div className="flex items-center gap-1">
                <span className="text-lg font-bold text-transit-tertiary">98.4%</span>
                <TrendingUp className="h-4 w-4 text-transit-tertiary" />
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-transit-surface/60 p-4 shadow-sm backdrop-blur-xl lg:flex-row lg:items-center">
          <div className="inline-flex rounded-xl bg-transit-surface-low p-1">
            <button
              type="button"
              onClick={() => setActiveTab('weekday')}
              className={`flex items-center gap-1 rounded-lg px-6 py-2 text-sm font-semibold transition-all duration-200 ${
                activeTab === 'weekday'
                  ? 'bg-transit-primary text-transit-on-primary shadow-[0_4px_16px_rgba(0,55,176,0.25)]'
                  : 'text-transit-on-surface-variant hover:text-transit-on-surface'
              }`}
            >
              <CalendarDays className="h-[18px] w-[18px]" />
              Weekdays (Sat – Thu)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weekend')}
              className={`flex items-center gap-1 rounded-lg px-6 py-2 text-sm font-semibold transition-all duration-200 ${
                activeTab === 'weekend'
                  ? 'bg-transit-primary text-transit-on-primary shadow-[0_4px_16px_rgba(0,55,176,0.25)]'
                  : 'text-transit-on-surface-variant hover:text-transit-on-surface'
              }`}
            >
              <Calendar className="h-[18px] w-[18px]" />
              Fridays & Official Holidays
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            <span className="shrink-0 px-1 font-label-caps uppercase text-transit-on-surface-variant">Corridor:</span>
            {ROUTE_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={() => setRouteFilter(filter.key)}
                className={`shrink-0 rounded-full px-4 py-1 text-xs font-semibold transition-all ${
                  routeFilter === filter.key
                    ? 'bg-transit-primary-fixed text-transit-on-primary-fixed'
                    : 'bg-transit-surface-high text-transit-on-surface-variant hover:text-transit-on-surface'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </section>

        <section className="w-full overflow-hidden rounded-2xl bg-transit-surface/80 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06),0_2px_6px_-1px_rgba(15,23,42,0.04)] backdrop-blur-2xl">
          <div className="flex flex-col justify-between gap-4 bg-gradient-to-r from-transit-inverse via-transit-inverse/95 to-transit-primary/90 px-9 py-4 text-transit-inverse-on sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-transit-secondary-fixed backdrop-blur-md">
                <Bus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-transit-inverse-on">Campus Terminal Departures</h2>
                <p className="text-xs text-transit-inverse-on/55">
                  Continuous rolling dispatch from Central Gate Hub A & Hub B
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 self-start rounded-full bg-white/10 px-4 py-1 font-label-caps tracking-wide text-transit-tertiary-fixed uppercase sm:self-center">
              <span className="h-2 w-2 rounded-full bg-transit-tertiary-fixed-dim" />
              Peak Dispatch Interval
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            {loading && <LoadingScreen variant="section" label="Loading schedules…" className="p-8" />}
            {error && <p className="p-8 text-center text-transit-error">{error}</p>}

            {!loading && !error && filtered.length === 0 && (
              <p className="p-8 text-center text-transit-on-surface-variant">No departures for this filter.</p>
            )}

            {!loading && !error && filtered.length > 0 && (
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-transit-surface-low font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                    <th className="px-6 py-4">Route Code</th>
                    <th className="px-4 py-4">Departure</th>
                    <th className="px-4 py-4">Origin</th>
                    <th className="px-4 py-4">Destination</th>
                    <th className="px-4 py-4">Frequency</th>
                    <th className="px-4 py-4">Live Status</th>
                    <th className="px-6 py-4 text-right">Seat Booking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-transit-surface-container text-sm text-transit-on-surface">
                  {filtered.map((schedule, index) => {
                    const meta = routeMeta(schedule);
                    const status = liveStatusFor(schedule, index, nowMinutes);
                    const reservePrimary = status !== 'scheduled';

                    return (
                      <motion.tr
                        key={`${schedule.route}-${schedule.departure}-${index}`}
                        className="group transition-colors duration-150 hover:bg-transit-surface-low/60"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${meta.iconClass}`}
                            >
                              <Bus className="h-5 w-5" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-base font-bold text-transit-on-surface">{meta.code}</span>
                              <span className="text-xs text-transit-on-surface-variant">{meta.subtitle}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div
                            className={`inline-flex items-center gap-1 rounded-lg bg-transit-surface-container px-2 py-1 text-sm font-semibold ${meta.timeClass}`}
                          >
                            <Clock className="h-4 w-4" />
                            {schedule.departure}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 text-transit-on-surface">
                            <CircleDot className="h-4 w-4 text-transit-primary" />
                            <span>{schedule.from}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1 font-semibold text-transit-on-surface">
                            <MapPin className="h-4 w-4 text-transit-secondary" />
                            <span>{schedule.to}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${meta.freqClass}`}>
                            {schedule.frequency}
                          </span>
                        </td>
                        <td className="px-4 py-4">{statusBadge(status)}</td>
                        <td className="px-6 py-4 text-right">
                          <Link
                            to="/booking"
                            className={`inline-flex items-center gap-1 rounded-xl px-4 py-1 text-xs font-semibold transition-all ${
                              reservePrimary
                                ? 'bg-transit-primary text-transit-on-primary shadow-[0_2px_8px_rgba(0,55,176,0.25)] hover:bg-transit-primary-container'
                                : 'bg-transit-surface-high text-transit-on-surface hover:bg-transit-primary hover:text-transit-on-primary'
                            }`}
                          >
                            Reserve
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="flex flex-col items-center justify-between gap-4 bg-transit-surface-low/70 px-9 py-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Info className="h-[18px] w-[18px] text-transit-primary" />
              <span className="text-xs text-transit-on-surface-variant">
                Showing {filtered.length} active departure{filtered.length === 1 ? '' : 's'} for the selected day window
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-transit-primary transition-colors hover:text-transit-primary-container"
              >
                <Download className="h-4 w-4" />
                Export PDF Timetable
              </button>
              <span className="text-transit-outline-variant">•</span>
              <Link
                to={canLiveTrack ? '/tracking' : '/login'}
                state={canLiveTrack ? undefined : { from: { pathname: '/tracking' } }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-transit-secondary hover:underline"
              >
                <Radar className="h-4 w-4" />
                {canLiveTrack ? 'Open Telemetry Radar' : 'Sign in for Radar'}
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-transit-surface/80 p-9 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-300 hover:shadow-[0_16px_36px_-6px_rgba(0,55,176,0.12)]">
            <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-transit-primary-fixed/30 blur-2xl transition-all group-hover:bg-transit-primary-fixed/50" />
            <div className="flex flex-col gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-transit-primary/10 text-transit-primary shadow-[0_0_12px_rgba(0,55,176,0.2)]">
                <Clock className="h-7 w-7" />
              </div>
              <div>
                <span className="font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                  Campus Transit Grid
                </span>
                <h3 className="mt-1 text-xl font-bold text-transit-on-surface">Operating Hours</h3>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between border-b border-transit-surface-container py-1">
                  <span className="text-sm text-transit-on-surface-variant">Weekdays (Sat – Thu)</span>
                  <span className="text-sm font-bold text-transit-primary">07:00 AM – 09:00 PM</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-transit-on-surface-variant">Weekends (Fridays)</span>
                  <span className="text-sm font-bold text-transit-on-surface">08:00 AM – 08:00 PM</span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 pt-4 text-xs font-semibold text-transit-primary">
              <BadgeCheck className="h-[18px] w-[18px]" />
              Gate pass clearance synced
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-transit-surface/80 p-9 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-300 hover:shadow-[0_16px_36px_-6px_rgba(0,106,72,0.12)]">
            <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-transit-tertiary-fixed/30 blur-2xl transition-all group-hover:bg-transit-tertiary-fixed/50" />
            <div className="flex flex-col gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-transit-tertiary/10 text-transit-tertiary shadow-[0_0_12px_rgba(0,106,72,0.2)]">
                <Gauge className="h-7 w-7" />
              </div>
              <div>
                <span className="font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                  Fast Lane Corridor
                </span>
                <h3 className="mt-1 text-xl font-bold text-transit-on-surface">Peak Express Windows</h3>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between border-b border-transit-surface-container py-1">
                  <span className="text-sm text-transit-on-surface-variant">Morning Surge</span>
                  <span className="text-sm font-bold text-transit-tertiary">07:00 AM – 09:30 AM</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-transit-on-surface-variant">Evening Surge</span>
                  <span className="text-sm font-bold text-transit-tertiary">04:30 PM – 07:00 PM</span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 pt-4 text-xs font-semibold text-transit-tertiary">
              <Zap className="h-[18px] w-[18px]" />
              Express non-stop corridor slots
            </div>
          </div>

          <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-transit-surface/80 p-9 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-300 hover:shadow-[0_16px_36px_-6px_rgba(0,104,122,0.12)]">
            <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-transit-secondary-fixed/30 blur-2xl transition-all group-hover:bg-transit-secondary-fixed/50" />
            <div className="flex flex-col gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-transit-secondary/10 text-transit-secondary shadow-[0_0_12px_rgba(0,104,122,0.2)]">
                <Calendar className="h-7 w-7" />
              </div>
              <div>
                <span className="font-label-caps tracking-wider text-transit-on-surface-variant uppercase">
                  Special Operations
                </span>
                <h3 className="mt-1 text-xl font-bold text-transit-on-surface">Holidays & Exams</h3>
              </div>
              <p className="text-xs leading-relaxed text-transit-on-surface-variant">
                Special dedicated shuttles operate during Midterm & Final examinations. Reduced circular frequency on
                public gazetted holidays.
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between pt-4">
              <Link
                to="/policy"
                className="inline-flex items-center gap-1 text-xs font-semibold text-transit-secondary hover:underline"
              >
                View Exam Special Protocols
                <ExternalLink className="h-4 w-4" />
              </Link>
              <span className="h-2 w-2 rounded-full bg-transit-secondary" />
            </div>
          </div>
        </section>

        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-transit-surface-low p-6 md:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-transit-surface-highest text-transit-primary">
              <IdCard className="h-[22px] w-[22px]" />
            </div>
            <div>
              <span className="text-lg font-semibold text-transit-on-surface">
                Mandatory Student & Faculty RFID Verification
              </span>
              <p className="text-xs text-transit-on-surface-variant">
                Tap your digital ID card at the boarding gate scanner at least 5 minutes prior to listed departure.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/booking"
              className="rounded-xl bg-transit-primary px-6 py-2 text-sm font-semibold text-transit-on-primary shadow-[0_4px_16px_rgba(0,55,176,0.25)] transition-all hover:bg-transit-primary-container"
            >
              Book Seat Now
            </Link>
            <Link
              to="/policy"
              className="rounded-xl bg-transit-surface px-4 py-2 text-sm font-semibold text-transit-on-surface transition-all hover:bg-transit-surface-high"
            >
              Read Policy
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
