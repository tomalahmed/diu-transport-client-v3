import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, LogIn, LogOut, Menu, X } from 'lucide-react';
import { ColorModeToggle } from './ColorModeToggle';
import { useAuth } from '../context/AuthContext';

const logo = new URL('../../assets/logo.png', import.meta.url).href;

type NavLink = { name: string; href: string };

function formatAlertTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const alertsRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const {
    isAuthenticated,
    isPortalUser,
    user,
    logout,
    notifications,
    activePings,
    unreadCount,
    markAllRead,
    clearAllAlerts,
    refreshActivePings,
  } = useAuth();

  const showBell = isAuthenticated && isPortalUser;
  const showBadge = unreadCount > 0 || activePings.length > 0;
  const canClear = notifications.length > 0 || activePings.length > 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setAlertsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!alertsOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (!alertsRef.current?.contains(event.target as Node)) {
        setAlertsOpen(false);
      }
    }

    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [alertsOpen]);

  async function toggleAlerts() {
    const next = !alertsOpen;
    setAlertsOpen(next);
    if (next) {
      await refreshActivePings();
      markAllRead();
    }
  }

  const canAccessBookings = isAuthenticated && isPortalUser;
  const bookingHref = canAccessBookings ? '/booking' : '/login';

  const navLinks: NavLink[] = [
    { name: 'Home', href: '/' },
    { name: 'Routes', href: '/routes' },
    { name: 'Schedule', href: '/schedule' },
    { name: 'Booking', href: bookingHref },
    ...(canAccessBookings ? [{ name: 'My Bookings', href: '/my-bookings' }] : []),
    ...(!isAuthenticated ? [{ name: 'Transport Guidelines', href: '/policy' }] : []),
  ];

  const isLinkActive = (name: string, href: string) => {
    if (name === 'Booking') {
      return location.pathname === '/booking';
    }
    return location.pathname === href;
  };

  const linkClass = (name: string, href: string) => {
    const active = isLinkActive(name, href);
    return [
      'px-3 py-2 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap lg:px-3.5 xl:px-4',
      active
        ? 'bg-transit-primary text-transit-on-primary shadow-[0_4px_16px_rgba(0,55,176,0.25)]'
        : 'text-transit-on-surface-variant hover:bg-transit-surface-high hover:text-transit-on-surface',
    ].join(' ');
  };

  function navLinkProps(link: NavLink) {
    if (link.name === 'Booking' && !canAccessBookings) {
      return { to: '/login' as const, state: { from: { pathname: '/booking' } } };
    }
    return { to: link.href };
  }

  const roleLabel =
    user?.role === 'teacher' ? 'Teacher' : user?.role === 'student' ? 'Student' : user?.role || '';

  const emptyAlerts = activePings.length === 0 && notifications.length === 0;

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 border-b backdrop-blur-xl transition-shadow ${
        scrolled
          ? 'border-transit-outline-variant/40 bg-transit-surface/90 shadow-[0_1px_12px_rgba(0,0,0,0.06)]'
          : 'border-transparent bg-transit-surface/80 shadow-[0_1px_8px_rgba(0,0,0,0.04)]'
      }`}
    >
      <div className="container-transit flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
        <Link to="/" className="flex min-w-0 shrink items-center gap-2 sm:gap-3">
          <img
            src={logo}
            alt="DIU Transport"
            className="h-7 w-auto shrink-0 object-contain drop-shadow-[0_0_10px_rgba(29,78,216,0.35)] sm:h-8"
          />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-base font-semibold tracking-tight text-transit-primary sm:text-lg">
              DIU Transport
            </span>
            <span className="hidden font-label-caps uppercase tracking-wider text-transit-on-surface-variant md:inline">
              Smart Campus Transit
            </span>
          </div>
        </Link>

        <nav className="hidden max-w-[min(100%,42rem)] items-center gap-0.5 overflow-x-auto rounded-full bg-transit-surface-low/70 p-1 lg:flex xl:max-w-none xl:gap-1">
          {navLinks.map((link) => (
            <Link
              key={`${link.name}-${link.href}`}
              {...navLinkProps(link)}
              className={linkClass(link.name, link.href)}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            to="/tracking"
            className="relative hidden items-center gap-2 rounded-xl bg-transit-primary px-3 py-2 text-sm font-semibold text-transit-on-primary shadow-[0_4px_20px_rgba(29,78,216,0.35)] transition hover:bg-transit-primary-container md:inline-flex xl:px-4"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-transit-tertiary-fixed opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-transit-tertiary-fixed" />
            </span>
            Track Bus
          </Link>

          <ColorModeToggle />

          {showBell && (
            <div className="relative" ref={alertsRef}>
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={alertsOpen}
                onClick={() => void toggleAlerts()}
                className="relative inline-flex rounded-xl p-2 text-transit-on-surface-variant transition-colors hover:bg-transit-surface-high hover:text-transit-on-surface"
              >
                <Bell className="h-[22px] w-[22px]" />
                {showBadge && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-transit-error ring-2 ring-transit-surface" />
                )}
              </button>

              <AnimatePresence>
                {alertsOpen && (
                  <motion.div
                    className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-2xl border border-transit-outline-variant/40 bg-transit-surface shadow-xl"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-transit-surface-high px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-transit-on-surface">Arrival alerts</p>
                        <p className="text-xs text-transit-on-surface-variant">
                          Wakeup pings and recent bus arrivals
                        </p>
                      </div>
                      {canClear && (
                        <button
                          type="button"
                          className="shrink-0 text-xs font-semibold text-transit-on-surface-variant hover:text-transit-error"
                          onClick={() => void clearAllAlerts()}
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                      {emptyAlerts && (
                        <p className="px-4 py-6 text-center text-sm text-transit-on-surface-variant">
                          No alerts yet — set a Wakeup Ping on Live Tracking
                        </p>
                      )}

                      {activePings.length > 0 && (
                        <div className="border-b border-transit-surface-low px-4 py-3">
                          <p className="mb-2 font-label-caps text-[10px] tracking-wider text-transit-on-surface-variant uppercase">
                            Waiting
                          </p>
                          <ul className="space-y-2">
                            {activePings.map((ping) => (
                              <li
                                key={ping.id}
                                className="rounded-xl bg-transit-surface-low px-3 py-2 text-sm text-transit-on-surface"
                              >
                                <span className="font-semibold">{ping.busId}</span>
                                <span className="text-transit-on-surface-variant"> → {ping.stopName}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {notifications.length > 0 && (
                        <div className="px-4 py-3">
                          <p className="mb-2 font-label-caps text-[10px] tracking-wider text-transit-on-surface-variant uppercase">
                            Recent arrivals
                          </p>
                          <ul className="space-y-2">
                            {notifications.map((item) => (
                              <li
                                key={item.id}
                                className="rounded-xl border border-transit-surface-high px-3 py-2"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-semibold text-transit-on-surface">{item.message}</p>
                                  <span className="shrink-0 text-[11px] text-transit-on-surface-variant">
                                    {formatAlertTime(item.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-transit-on-surface-variant">
                                  {item.busId} · {item.stopName}
                                  {item.route ? ` · ${item.route}` : ''}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-transit-surface-high bg-transit-surface-low/60 px-4 py-2.5">
                      <Link
                        to="/tracking"
                        className="text-xs font-semibold text-transit-primary hover:underline"
                        onClick={() => setAlertsOpen(false)}
                      >
                        Go to Live Tracking
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {isAuthenticated && isPortalUser ? (
            <div className="hidden items-center gap-2 md:flex">
              <div className="relative">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-transit-primary-container text-xs font-bold text-transit-on-primary ring-2 ring-transit-primary ring-offset-2 ring-offset-transit-surface shadow-[0_0_12px_2px_rgba(29,78,216,0.25)]">
                  {(user?.name || 'U')
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-transit-tertiary-fixed-dim ring-1 ring-transit-surface" />
              </div>
              <div className="hidden max-w-[9rem] flex-col text-left xl:flex">
                <span className="truncate text-xs font-semibold leading-tight text-transit-on-surface">
                  {user?.name}
                </span>
                <span className="truncate text-[11px] leading-none text-transit-on-surface-variant">
                  {user?.studentId ? `${roleLabel} ID #${user.studentId}` : roleLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-xl p-2 text-transit-on-surface-variant transition hover:bg-transit-surface-high hover:text-transit-on-surface"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-1.5 rounded-xl border border-transit-outline-variant px-3 py-2 text-sm font-semibold text-transit-on-surface transition hover:bg-transit-surface-low sm:inline-flex"
            >
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          )}

          <button
            type="button"
            className="rounded-xl p-2 text-transit-on-surface hover:bg-transit-surface-high lg:hidden"
            onClick={() => setIsOpen((open) => !open)}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-transit-outline-variant/40 bg-transit-surface lg:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="container-transit space-y-1 py-4">
              {navLinks.map((link) => (
                <Link
                  key={`${link.name}-${link.href}`}
                  {...navLinkProps(link)}
                  className={`block rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    isLinkActive(link.name, link.href)
                      ? 'bg-transit-primary text-transit-on-primary'
                      : 'text-transit-on-surface-variant hover:bg-transit-surface-low'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/tracking"
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-transit-primary px-3 py-2.5 text-sm font-semibold text-transit-on-primary md:hidden"
              >
                Track Bus
              </Link>
              {isAuthenticated && isPortalUser ? (
                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-transit-outline-variant px-3 py-2.5 text-sm font-semibold text-transit-on-surface md:hidden"
                >
                  <LogOut className="h-4 w-4" />
                  Logout ({user?.name})
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 rounded-xl border border-transit-outline-variant px-3 py-2.5 text-sm font-semibold text-transit-on-surface sm:hidden"
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
