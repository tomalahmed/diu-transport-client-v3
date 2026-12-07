import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Bus, Lock, Mail } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const DEMO_ACCOUNTS = [
  { role: 'Student', email: 'ahmed@diu.edu.bd', password: 'student123' },
  { role: 'Teacher', email: 'teacher@diu.edu.bd', password: 'teacher123' },
] as const;

export function StudentLogin() {
  const { login, logout, isAuthenticated, isPortalUser, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const redirectTo = from?.pathname
    ? `${from.pathname}${from.search || ''}`
    : '/tracking';

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to={redirectTo} replace />;
  }

  function applyDemo(account: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
    setNeedsVerification(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNeedsVerification(false);

    try {
      const user = await login(email, password);
      if (user.role !== 'student' && user.role !== 'teacher') {
        await logout();
        setError('Please use the admin login for staff accounts');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
      setNeedsVerification(
        err instanceof ApiError
        && err.status === 403
        && message === 'Verify your email before signing in',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-y-auto bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 py-8">
      <Link
        to="/"
        className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:top-6 sm:left-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to website
      </Link>

      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <motion.div
        className="w-full max-w-md rounded-2xl border border-transit-outline-variant/30 bg-transit-surface p-6 text-transit-on-surface shadow-2xl sm:p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-transit-primary/10">
            <Bus className="h-7 w-7 text-transit-primary" />
          </div>
          <h1 className="text-2xl text-transit-on-surface">Student/Teacher Login</h1>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            Access live tracking, arrival alerts, and seat booking
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-transit-on-surface">Email</label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 pr-4 pl-10 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-transit-on-surface">Password</label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 pr-4 pl-10 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary"
                required
              />
            </div>
          </div>

          {error && <p className="text-sm text-transit-error">{error}</p>}
          {needsVerification && (
            <p className="text-center text-sm text-transit-on-surface-variant">
              <Link
                to={`/verify-email?email=${encodeURIComponent(email.trim())}`}
                className="text-transit-primary hover:underline"
              >
                Enter or resend your verification code
              </Link>
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-transit-on-surface-variant">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-transit-primary hover:underline">
            Register here
          </Link>
        </p>

        <div className="mt-6 border-t border-transit-outline-variant/30 pt-4">
          <p className="mb-3 text-center text-sm text-transit-on-surface-variant">
            Explore without registering
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((account) => {
              const selected = email === account.email && password === account.password;
              return (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => applyDemo(account)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    selected
                      ? 'border-transit-primary bg-transit-primary/10'
                      : 'border-transit-outline-variant/40 bg-transit-surface-low hover:bg-transit-surface-high'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-transit-on-surface">{account.role}</span>
                    <span className="text-xs text-transit-primary">{selected ? 'Filled' : 'Use'}</span>
                  </span>
                  <span className="mt-1 block truncate text-xs text-transit-on-surface-variant">
                    {account.email}
                  </span>
                  <span className="mt-0.5 block font-mono text-xs text-transit-on-surface">
                    {account.password}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
