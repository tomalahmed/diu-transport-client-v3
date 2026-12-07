import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Bus, Lock, Mail } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { cn } from '../../components/ui/utils';
import { useAuth } from '../../context/AuthContext';
import {
  adminCardClass,
  adminEyebrowClass,
  adminFieldClass,
  adminLabelClass,
  adminPageShellClass,
} from '../ui';

const DEMO_ACCOUNT = {
  email: 'admin@diu.edu.bd',
  password: 'demo123',
};

export function AdminLogin() {
  const { login, logout, isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState(DEMO_ACCOUNT.email);
  const [password, setPassword] = useState(DEMO_ACCOUNT.password);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

  if (!loading && isAuthenticated && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const demoFilled = email === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password;

  function applyDemo() {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const user = await login(email, password);
      if (user.role !== 'admin') {
        await logout();
        setError('Admin access only. Please use student login.');
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`relative min-h-screen overflow-y-auto px-4 py-8 ${adminPageShellClass}`}>
      <Link
        to="/"
        className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-xl border border-transit-outline-variant/40 bg-transit-surface px-3 py-2 text-sm font-semibold text-transit-on-surface transition hover:bg-transit-surface-high sm:top-6 sm:left-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to website
      </Link>

      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
      <motion.div
        className={`w-full max-w-md ${adminCardClass} border-t-transit-primary/50 p-6 shadow-2xl sm:p-8`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-transit-primary/10">
            <Bus className="h-7 w-7 text-transit-primary" />
          </div>
          <p className={adminEyebrowClass}>Command center</p>
          <h1 className="text-2xl font-semibold tracking-tight text-transit-on-surface">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            DIU Transport Management Panel
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className={adminLabelClass}>Email</label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={cn(adminFieldClass, 'pr-4 pl-10')}
                required
              />
            </div>
          </div>

          <div>
            <label className={adminLabelClass}>Password</label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={cn(adminFieldClass, 'pr-4 pl-10')}
                required
              />
            </div>
          </div>

          {error && <p className="text-sm text-transit-error">{error}</p>}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 border-t border-transit-outline-variant/30 pt-4">
          <button
            type="button"
            onClick={applyDemo}
            aria-pressed={demoFilled}
            className={`w-full rounded-xl border px-3 py-3 text-left transition ${
              demoFilled
                ? 'border-transit-primary bg-transit-primary/10'
                : 'border-transit-outline-variant/40 bg-transit-surface-low hover:bg-transit-surface-high'
            }`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-transit-on-surface">Demo admin</span>
              <span className="text-xs text-transit-primary">{demoFilled ? 'Filled' : 'Use'}</span>
            </span>
            <span className="mt-1 block truncate text-xs text-transit-on-surface-variant">
              {DEMO_ACCOUNT.email}
            </span>
            <span className="mt-0.5 block font-mono text-xs text-transit-on-surface">
              {DEMO_ACCOUNT.password}
            </span>
          </button>
        </div>
      </motion.div>
      </div>
    </div>
  );
}
