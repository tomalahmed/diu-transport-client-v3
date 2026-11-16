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

export function AdminLogin() {
  const { login, logout, isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('admin@diu.edu.bd');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

  if (!loading && isAuthenticated && isAdmin) {
    return <Navigate to={redirectTo} replace />;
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
    <div className={`relative flex min-h-screen items-center justify-center px-4 ${adminPageShellClass}`}>
      <Link
        to="/"
        className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-xl border border-transit-outline-variant/40 bg-transit-surface px-3 py-2 text-sm font-semibold text-transit-on-surface transition hover:bg-transit-surface-high sm:top-6 sm:left-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to website
      </Link>

      <motion.div
        className={`w-full max-w-md ${adminCardClass} border-t-transit-primary/50 p-8 shadow-2xl`}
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

        <p className="mt-6 text-center font-mono text-xs text-transit-on-surface-variant/80">
          Demo credentials: admin@diu.edu.bd / demo123
        </p>
      </motion.div>
    </div>
  );
}
