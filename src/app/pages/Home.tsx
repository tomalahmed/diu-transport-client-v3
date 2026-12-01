import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CalendarCheck, MapPin } from 'lucide-react';
import { Hero } from '../components/Hero';
import { Features } from '../components/Features';
import { HowItWorks } from '../components/HowItWorks';
import { Stats } from '../components/Stats';
import { TripStatusBanner } from '../components/TripStatusBanner';
import { useAuth } from '../context/AuthContext';
import { apiGet } from '../lib/api';
import type { TrackingBus } from '../lib/types';

export function Home() {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canLiveTrack = isAuthenticated && isPortalUser;
  const [buses, setBuses] = useState<TrackingBus[]>([]);
  const [busesLoading, setBusesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    apiGet<TrackingBus[]>('/buses/active')
      .then((data) => {
        if (!cancelled) setBuses(data);
      })
      .catch(() => {
        if (!cancelled) setBuses([]);
      })
      .finally(() => {
        if (!cancelled) setBusesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-transit-bg">
      <TripStatusBanner className="container-page pt-6" />
      <Hero activeBuses={buses.length} />
      <Features />
      <HowItWorks />
      <Stats buses={buses} loading={busesLoading} />

      <section className="relative bg-transit-surface-low py-20" id="routes-section">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-r from-[#060d1f] via-blue-900 to-[#0b132b] p-8 shadow-2xl sm:p-12 lg:p-16">
            <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-cyan-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-600/25 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center justify-between gap-8 lg:flex-row">
              <div className="max-w-2xl text-center lg:text-left">
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-cyan-300 uppercase">
                  <CalendarCheck className="h-3.5 w-3.5 text-cyan-400" />
                  Campus schedules &amp; live radar
                </span>
                <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
                  Ready to plan your next campus ride?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Check route details, departure windows, and free seat availability — then track your shuttle live
                  before you leave the stop.
                </p>
              </div>
              <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
                <Link
                  to="/schedule"
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-8 py-3.5 text-center text-sm font-bold text-white shadow-[0_0_35px_-5px_rgba(37,99,235,0.45)] transition duration-300 hover:from-blue-500 hover:to-cyan-400 sm:w-auto"
                >
                  <span>Open Schedule</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  to={canLiveTrack ? '/tracking' : '/login'}
                  state={canLiveTrack ? undefined : { from: { pathname: '/tracking' } }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-center text-sm font-semibold text-slate-200 backdrop-blur-md transition duration-300 hover:bg-white/15 hover:text-white sm:w-auto"
                >
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  <span>{canLiveTrack ? 'Track Live Radar' : 'Sign in to Track'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
