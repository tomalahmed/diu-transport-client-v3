import { Link } from 'react-router';
import { ArrowUpRight, Bus, RadioTower } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import type { TrackingBus } from '../lib/types';

function statusLabel(status: TrackingBus['status']) {
  if (status === 'active') return 'EN ROUTE';
  if (status === 'delayed') return 'DELAYED';
  if (status === 'maintenance') return 'MAINTENANCE';
  return 'OFFLINE';
}

function statusClasses(status: TrackingBus['status']) {
  if (status === 'active') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  if (status === 'delayed') return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
  if (status === 'maintenance') return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
  return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
}

function occupancyPct(bus: TrackingBus) {
  if (!bus.capacity) return 0;
  return Math.min(100, Math.round((bus.passengers / bus.capacity) * 100));
}

function barGradient(index: number) {
  if (index % 3 === 0) return 'from-blue-500 to-cyan-400';
  if (index % 3 === 1) return 'from-cyan-400 to-emerald-400';
  return 'from-purple-500 to-indigo-400';
}

function cardBorder(index: number) {
  if (index % 3 === 0) return 'border-cyan-500/30';
  if (index % 3 === 1) return 'border-blue-500/40';
  return 'border-purple-500/30';
}

function labelColor(index: number) {
  if (index % 3 === 0) return 'text-cyan-400';
  if (index % 3 === 1) return 'text-blue-300';
  return 'text-purple-300';
}

interface StatsProps {
  buses?: TrackingBus[];
  loading?: boolean;
}

export function Stats({ buses = [], loading = false }: StatsProps) {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canLiveTrack = isAuthenticated && isPortalUser;
  const showcase = buses.slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-[#060d1f] py-20" id="radar-section">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/2 left-1/3 h-96 w-96 -translate-y-1/2 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute right-10 bottom-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px]" />
      </div>

      <div className="container-page relative">
        <motion.div
          className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/90 shadow-2xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-xs font-bold tracking-wider text-slate-200 uppercase sm:text-sm">
                Corridor Hub · Live Telemetry Stream
              </span>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs text-slate-400">
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <RadioTower className="h-3.5 w-3.5 text-cyan-400" />
                DSC CENTRAL DISPATCH
              </span>
              <span className="rounded border border-blue-500/30 bg-blue-500/20 px-2.5 py-1 text-blue-300">
                {loading ? 'SYNCING…' : 'FEED LIVE'}
              </span>
            </div>
          </div>

          <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-gradient-to-r from-[#060d1f] via-slate-900 to-[#0b132b] p-6 lg:min-h-[500px] lg:p-12">
            <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] opacity-20 [background-size:20px_20px]" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-40 mix-blend-screen">
              <Bus className="h-[240px] w-[240px] text-cyan-700/30 blur-[1px] lg:h-[340px] lg:w-[340px]" strokeWidth={1} />
            </div>

            <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
              {loading && showcase.length === 0 && (
                <p className="col-span-full text-center text-sm text-slate-400">Loading live fleet…</p>
              )}
              {!loading && showcase.length === 0 && (
                <p className="col-span-full text-center text-sm text-slate-400">
                  No active buses right now. Open Live Tracking when the fleet is online.
                </p>
              )}
              {showcase.map((bus, index) => {
                const pct = occupancyPct(bus);
                const id = bus.busId || bus.id;
                return (
                  <div
                    key={bus.id}
                    className={`rounded-2xl border bg-[rgba(11,19,43,0.78)] p-5 shadow-[0_20px_40px_-15px_rgba(2,6,23,0.65),0_0_0_1px_rgba(255,255,255,0.1)] backdrop-blur-[14px] transition duration-300 hover:-translate-y-1 ${cardBorder(index)}`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-semibold tracking-wider uppercase ${labelColor(index)}`}
                      >
                        {id} · {bus.route}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-bold ${statusClasses(bus.status)}`}
                      >
                        {statusLabel(bus.status)}
                      </span>
                    </div>
                    <div className="mb-2 flex items-baseline justify-between gap-2">
                      <h4 className="text-xl font-extrabold text-white">{bus.eta || '—'}</h4>
                      <span className="font-mono text-xs text-slate-300">Next: {bus.nextStop || '—'}</span>
                    </div>
                    <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-2 rounded-full bg-gradient-to-r ${barGradient(index)}`}
                        style={{ width: `${Math.max(pct, 8)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>
                        Occupancy: {bus.passengers}/{bus.capacity} Seats
                      </span>
                      <span className="font-semibold text-emerald-400">{bus.currentLocation || 'On corridor'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 bg-[#060d1f] px-6 py-4">
            <span className="font-mono text-xs text-slate-400">
              Telemetry feeds from Daffodil Smart City fleet tracking
              {buses.length > 0 ? ` · ${buses.length} active` : ''}.
            </span>
            <Link
              to={canLiveTrack ? '/tracking' : '/login'}
              state={canLiveTrack ? undefined : { from: { pathname: '/tracking' } }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
            >
              <span>{canLiveTrack ? 'View full dynamic corridor radar' : 'Sign in for full corridor radar'}</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
