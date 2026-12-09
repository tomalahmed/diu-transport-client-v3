import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router';
import { Mail } from 'lucide-react';
import {
  AuthDivider,
  AuthPasswordField,
  AuthPortal,
  AuthRailHeadline,
  GoogleSignInButton,
  authAlertClass,
  authInputClass,
  authLabelClass,
  authPrimaryButtonClass,
} from '../components/AuthPortal';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

const GOOGLE_NOTICES: Record<string, string> = {
  domain: 'Use a DIU email address ending in @diu.edu.bd',
  unverified: 'Google has not verified this email',
  unavailable: 'Google sign-in is not available right now',
  failed: 'Google sign-in did not complete. Try again.',
  conflict: 'This email is linked to a different Google account',
};

export function StudentLogin() {
  const { login, logout, isAuthenticated, isPortalUser, user, loading } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const redirectTo = from?.pathname
    ? `${from.pathname}${from.search || ''}`
    : '/tracking';
  const googleNotice = GOOGLE_NOTICES[searchParams.get('google') || ''] || null;

  if (!loading && isAuthenticated && user?.profileComplete === false) {
    return <Navigate to="/complete-profile" replace />;
  }

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setNeedsVerification(false);

    try {
      const signedIn = await login(email, password);
      if (signedIn.profileComplete === false) return;
      if (signedIn.role !== 'student' && signedIn.role !== 'teacher') {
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
    <AuthPortal
      chip="Ashulia & Dhanmondi Routes"
      title="Student/Teacher Login"
      description="Access live tracking, arrival alerts, and seat booking"
      railIntro={(
        <AuthRailHeadline title="Campus shuttles, right on schedule.">
          Track live bus locations, get arrival alerts at your stop, and reserve your seat before departure.
        </AuthRailHeadline>
      )}
      railCard={(
        <div className="flex flex-col gap-3 rounded-[8px] border border-white/20 bg-[#002a86] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-[0.2px] text-white">Live Route Status</span>
            <span className="inline-flex items-center rounded-full bg-[#A73A00] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.25px] text-white">
              On Time
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold text-white">DSC Campus → Mirpur 10</span>
            <span className="text-xs text-white">Next departure in 6 min • Gate 2</span>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-white/20 pt-2">
            <div className="flex flex-col">
              <span className="text-lg font-semibold tabular-nums text-white">14</span>
              <span className="text-xs text-white">Active buses</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold tabular-nums text-white">15 min</span>
              <span className="text-xs text-white">Peak headway</span>
            </div>
          </div>
        </div>
      )}
    >
      <form id="login-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1.5" htmlFor="login-email">
          <span className={authLabelClass}>Email</span>
          <span className="relative flex items-center">
            <Mail className="pointer-events-none absolute left-3 h-5 w-5 text-[#434655]" aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@diu.edu.bd"
              className={`${authInputClass} pr-3.5 pl-10`}
              required
            />
          </span>
        </label>

        <AuthPasswordField
          id="login-password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="Enter your password"
        />

        {googleNotice && <p role="alert" className={authAlertClass}>{googleNotice}</p>}
        {error && <p role="alert" className={authAlertClass}>{error}</p>}
        {needsVerification && (
          <p className="text-center text-sm text-[#434655]">
            <Link
              to={`/verify-email?email=${encodeURIComponent(email.trim())}`}
              className="text-sm font-semibold text-[#0037B0] hover:underline"
            >
              Enter or resend your verification code
            </Link>
          </p>
        )}

        <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <AuthDivider />
      <GoogleSignInButton />

      <p className="text-center text-sm text-[#434655]">
        Don&apos;t have an account?
        <Link to="/register" className="ml-1 text-sm font-semibold text-[#0037B0] hover:underline">
          Register here
        </Link>
      </p>
    </AuthPortal>
  );
}
