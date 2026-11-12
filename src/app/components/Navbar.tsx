import React from 'react';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, MapPin, Route, Clock, Phone, Home, Shield, Users, ChevronDown, LogIn, LogOut, Armchair, Ticket } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';

const logo = new URL('../../assets/logo.png', import.meta.url).href;

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExtraOpen, setIsExtraOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { isAuthenticated, isPortalUser, user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Routes', href: '/routes', icon: Route },
    { name: 'Live Tracking', href: '/tracking', icon: MapPin },
    { name: 'Schedule', href: '/schedule', icon: Clock },
    ...(isPortalUser
      ? [
          { name: 'Booking', href: '/booking', icon: Armchair },
          { name: 'My Bookings', href: '/my-bookings', icon: Ticket },
        ]
      : []),
  ];

  const extraLinks = [
    { name: 'Drivers', href: '/drivers', icon: Users },
    { name: 'Policy', href: '/policy', icon: Shield },
    { name: 'Contact', href: '/contact', icon: Phone }
  ];

  const brandIsActive = location.pathname === '/';

  return (
    <motion.nav
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-slate-200/90 bg-white/90 shadow-sm backdrop-blur'
          : 'border-slate-100 bg-white'
      }`}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="inline-flex shrink-0 items-center gap-3">
            <img src={logo} alt="DIU Transport Logo" className="h-9 w-9 rounded-lg object-contain bg-white p-1" />
            <div className="leading-tight">
              <p className={`text-base ${brandIsActive ? 'text-blue-700' : 'text-slate-900'}`}>DIU Transport</p>
              <p className="text-xs text-slate-500">Daffodil International University</p>
            </div>
          </Link>

          <div className="hidden min-w-0 flex-1 items-center justify-end lg:flex">
            <div className="flex min-w-0 max-w-full items-center gap-3 overflow-x-auto whitespace-nowrap [scrollbar-width:none] xl:gap-5 [&::-webkit-scrollbar]:hidden">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={`inline-flex shrink-0 items-center gap-1 text-sm transition-colors ${
                  location.pathname === link.href
                    ? 'text-blue-700'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                <link.icon className="h-4 w-4" />
                <span>{link.name}</span>
              </Link>
            ))}
            <div className="group relative shrink-0">
              <button
                type="button"
                className={`inline-flex items-center gap-1 text-sm transition-colors ${
                  extraLinks.some((link) => location.pathname === link.href)
                    ? 'text-blue-700'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                <span>Others</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              <div className="invisible absolute right-0 top-full z-20 mt-2 w-44 rounded-lg border border-slate-200 bg-white p-1 opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                {extraLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                      location.pathname === link.href
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-blue-700'
                    }`}
                  >
                    <link.icon className="h-4 w-4" />
                    <span>{link.name}</span>
                  </Link>
                ))}
              </div>
            </div>
            {!isPortalUser && (
              <Link to="/tracking" className="shrink-0">
                <Button size="sm" className="bg-blue-700 text-white hover:bg-blue-800">
                  <MapPin className="mr-1 h-4 w-4" />
                  Track Bus
                </Button>
              </Link>
            )}
            {isAuthenticated && isPortalUser ? (
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden max-w-28 truncate text-sm text-slate-600 xl:inline">{user?.name}</span>
                <Button variant="outline" size="sm" onClick={() => logout()}>
                  <LogOut className="mr-1 h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link to="/login" className="shrink-0">
                <Button variant="outline" size="sm">
                  <LogIn className="mr-1 h-4 w-4" />
                  Login
                </Button>
              </Link>
            )}
            </div>
          </div>

          <button
            className="rounded-md p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            onClick={() => {
              setIsOpen((prev) => !prev);
              setIsExtraOpen(false);
            }}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="overflow-hidden lg:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <div className="space-y-2 border-t border-slate-100 py-4">
                {navLinks.map((link) => (
                  <Link key={link.name} to={link.href} onClick={() => setIsOpen(false)}>
                    <span
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                        location.pathname === link.href
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.name}
                    </span>
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => setIsExtraOpen((prev) => !prev)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    extraLinks.some((link) => location.pathname === link.href)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Users className="h-4 w-4" />
                    Others
                  </span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isExtraOpen ? 'rotate-180' : ''}`} />
                </button>
                {isExtraOpen && (
                  <div className="space-y-1 pl-4">
                    {extraLinks.map((link) => (
                      <Link key={link.name} to={link.href} onClick={() => setIsOpen(false)}>
                        <span
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                            location.pathname === link.href
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <link.icon className="h-4 w-4" />
                          {link.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 px-3 pt-2">
                  {isAuthenticated && isPortalUser ? (
                    <Button variant="outline" className="w-full" onClick={() => logout()}>
                      <LogOut className="mr-1 h-4 w-4" />
                      Logout
                    </Button>
                  ) : (
                    <Link to="/login" className="w-full" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full">
                        <LogIn className="mr-1 h-4 w-4" />
                        Login
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
