import { Link } from 'react-router';
import { ArrowRight, Clock, Crosshair, Route, SatelliteDish, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const pillars = [
  {
    icon: Clock,
    title: 'On-time operations',
    text: 'Corridor telemetry aligned with campus lecture windows and peak service hours.',
    iconWrap: 'bg-blue-500/10 border-blue-500/30 text-cyan-400',
    hoverTitle: 'group-hover:text-cyan-300',
  },
  {
    icon: Shield,
    title: 'Verified Safer Commuting',
    text: 'GPS-tracked fleet, monitored operators, faculty priority seats, and campus SOS contacts.',
    iconWrap: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    hoverTitle: 'group-hover:text-emerald-300',
  },
  {
    icon: Crosshair,
    title: 'Instant Live ETA',
    text: 'Live bus location, stop progression, and seat occupancy before you leave for the stop.',
    iconWrap: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
    hoverTitle: 'group-hover:text-cyan-300',
  },
];

export function Hero({ activeBuses = 0 }: { activeBuses?: number }) {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canLiveTrack = isAuthenticated && isPortalUser;
  const trackTo = canLiveTrack ? '/tracking' : '/login';
  const trackState = canLiveTrack ? undefined : { from: { pathname: '/tracking' } };

  return (
    <section className="relative overflow-hidden border-b border-slate-800 bg-[#060d1f] pt-12 pb-24 lg:pt-20 lg:pb-32">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[550px] w-[850px] -translate-x-1/2 rounded-full bg-gradient-to-b from-blue-600/25 via-cyan-500/20 to-transparent blur-[110px]" />
        <div className="absolute top-1/3 -left-32 h-80 w-80 rounded-full bg-blue-700/20 blur-[90px]" />
        <div className="absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-cyan-600/15 blur-[100px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="container-page relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-cyan-500/30 bg-slate-900/90 px-4 py-1.5 text-cyan-300 shadow-[0_0_35px_-5px_rgba(6,182,212,0.4)] backdrop-blur-md">
            <span className="h-2 w-2 animate-ping rounded-full bg-cyan-400" />
            <span className="font-mono text-[11px] font-semibold tracking-wide uppercase sm:text-xs">
              Campus Transportation Intelligence · Smart Mobility
            </span>
          </div>

          <h1 className="mx-auto max-w-5xl text-4xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl">
            DIU Transport for{' '}
            <span className="bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">
              Faster, Safer
            </span>{' '}
            Daily Commute
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg lg:text-xl">
            Real-time bus telemetry, free seat reservations, reliable route schedules, and campus-wide transit
            updates for students, faculty, and staff.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link
              to={trackTo}
              state={trackState}
              className="flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 px-8 py-3.5 text-sm font-bold text-white shadow-[0_0_35px_-5px_rgba(37,99,235,0.45)] transition duration-300 hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-400 sm:text-base"
            >
              <SatelliteDish className="h-4 w-4" />
              <span>{canLiveTrack ? 'Track Live Bus' : 'Sign in to Track'}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              to="/routes"
              className="flex items-center gap-2.5 rounded-full border border-slate-700/90 bg-slate-800/80 px-7 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition duration-300 hover:bg-slate-700/80 hover:text-white sm:text-base"
            >
              <Route className="h-4 w-4 text-cyan-400" />
              <span>Explore Corridors &amp; Routes</span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-cyan-300/80">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            <span>{activeBuses > 0 ? `${activeBuses} ACTIVE BUSES IN FLEET` : 'FLEET TELEMETRY SYNCING'}</span>
            <span className="text-slate-600">·</span>
            <span>FREE SEAT RESERVATIONS</span>
            <span className="text-slate-600">·</span>
            <span>CAMPUS WIDE SYNC</span>
          </div>
        </motion.div>

        <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-5 text-left md:grid-cols-3">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-blue-500/20 bg-[rgba(11,19,43,0.78)] p-6 backdrop-blur-[14px] transition duration-300 hover:-translate-y-1 hover:border-blue-400/40"
              >
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border text-xl transition-transform group-hover:scale-110 ${item.iconWrap}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className={`mb-2 text-lg font-bold text-white transition-colors ${item.hoverTitle}`}>
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
