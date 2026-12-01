import { Link } from 'react-router';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Leaf,
  MapPinned,
  Satellite,
  Ticket,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

type FeatureCard = {
  icon: typeof MapPinned;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  loginFrom?: string;
  iconWrap: string;
  titleHover: string;
  linkClass: string;
  borderHover: string;
};

const features: FeatureCard[] = [
  {
    icon: MapPinned,
    title: 'Structured Route Coverage',
    description:
      'Clear corridor maps with stop sequences, interchange nodes, and operating windows across Dhaka & Ashulia feeder lines.',
    href: '/routes',
    linkLabel: 'View corridor sequences',
    iconWrap:
      'bg-blue-50 border-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-400',
    titleHover: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
    linkClass: 'text-blue-600 dark:text-blue-400',
    borderHover: 'hover:border-blue-400/50',
  },
  {
    icon: Satellite,
    title: 'Live Bus Telemetry & Radar',
    description:
      'Monitor active buses, next-stop ETA, and seat occupancy before you walk out — refreshed from live GPS feeds.',
    href: '/tracking',
    linkLabel: 'Open live radar view',
    loginFrom: '/tracking',
    iconWrap:
      'bg-cyan-50 border-cyan-100 text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white dark:bg-cyan-500/15 dark:border-cyan-500/30 dark:text-cyan-400',
    titleHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-400',
    linkClass: 'text-cyan-600 dark:text-cyan-400',
    borderHover: 'hover:border-cyan-400/50',
  },
  {
    icon: Ticket,
    title: 'Smart Seat Reservations',
    description:
      'Reserve free seats for peak hours, respect faculty priority slots, and confirm with an instant boarding pass.',
    href: '/booking',
    linkLabel: 'Book campus seat',
    iconWrap:
      'bg-indigo-50 border-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-indigo-400',
    titleHover: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
    linkClass: 'text-indigo-600 dark:text-indigo-400',
    borderHover: 'hover:border-indigo-400/50',
  },
  {
    icon: CalendarDays,
    title: 'Master Transit Schedule',
    description:
      'Weekday, weekend, and peak windows grouped by time block for dependable arrival planning.',
    href: '/schedule',
    linkLabel: 'Inspect timetables',
    iconWrap:
      'bg-sky-50 border-sky-100 text-sky-600 group-hover:bg-sky-600 group-hover:text-white dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-400',
    titleHover: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',
    linkClass: 'text-sky-600 dark:text-sky-400',
    borderHover: 'hover:border-sky-400/50',
  },
  {
    icon: Bell,
    title: 'Real-Time Service Advisories',
    description:
      'Trip status changes, arrival pings, and operational notices surface in the portal so you can adjust early.',
    href: '/tracking',
    linkLabel: 'Open live tracking',
    loginFrom: '/tracking',
    iconWrap:
      'bg-amber-50 border-amber-100 text-amber-600 group-hover:bg-amber-500 group-hover:text-white dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-400',
    titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    linkClass: 'text-amber-600 dark:text-amber-400',
    borderHover: 'hover:border-amber-400/50',
  },
  {
    icon: Leaf,
    title: 'Transit Passes & History',
    description:
      'View upcoming reservations, cancel before cutoff, and keep boarding QR stubs ready from My Bookings.',
    href: '/my-bookings',
    linkLabel: 'View my passes',
    loginFrom: '/my-bookings',
    iconWrap:
      'bg-emerald-50 border-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400',
    titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
    linkClass: 'text-emerald-600 dark:text-emerald-400',
    borderHover: 'hover:border-emerald-400/50',
  },
];

export function Features() {
  const { isAuthenticated, isPortalUser } = useAuth();
  const canAccessBookings = isAuthenticated && isPortalUser;

  return (
    <section
      className="relative bg-gradient-to-b from-transit-bg via-transit-surface to-transit-surface-low py-24"
      id="features-section"
    >
      <div className="container-page">
        <motion.div
          className="mx-auto mb-16 max-w-3xl text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <span className="rounded-full border border-blue-200/60 bg-blue-50 px-3.5 py-1.5 text-xs font-bold tracking-widest text-blue-600 uppercase dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-400">
            Comprehensive App Suite
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-transit-on-surface sm:text-4xl">
            Everything needed for daily transport
          </h2>
          <p className="mt-3 text-base text-transit-on-surface-variant sm:text-lg">
            A complete student-first transport portal with route intelligence, live telemetry, free seat booking, and
            campus policy support.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const needsLogin = Boolean(feature.loginFrom) && !canAccessBookings;
            const to = needsLogin ? '/login' : feature.href;
            const linkState = needsLogin
              ? { from: { pathname: feature.loginFrom } }
              : undefined;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: index * 0.05 }}
              >
                <Link
                  to={to}
                  state={linkState}
                  className={`group block h-full rounded-2xl border border-transit-outline-variant/40 bg-transit-surface p-7 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08),0_0_1px_1px_rgba(59,130,246,0.12)] transition duration-300 hover:shadow-xl dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] ${feature.borderHover}`}
                >
                  <div
                    className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border text-xl transition-colors ${feature.iconWrap}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3
                    className={`mb-2 text-lg font-bold text-transit-on-surface transition-colors ${feature.titleHover}`}
                  >
                    {feature.title}
                  </h3>
                  <p className="mb-4 text-sm leading-relaxed text-transit-on-surface-variant">{feature.description}</p>
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold transition-transform group-hover:translate-x-1 ${feature.linkClass}`}
                  >
                    <span>{feature.linkLabel}</span>
                    <ChevronRight className="h-2.5 w-2.5" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
