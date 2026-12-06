import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { Bus, Mail } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

export function VerifyEmail() {
  const { verifyEmail, resendVerification, isAuthenticated, isPortalUser, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to="/tracking" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setInfo(null);

    try {
      await verifyEmail(email.trim(), code.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError(null);
    setInfo(null);

    try {
      const message = await resendVerification(email.trim());
      setInfo(message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send a verification code');
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 py-12">
      <motion.div
        className="w-full max-w-md rounded-2xl border border-transit-outline-variant/30 bg-transit-surface p-8 text-transit-on-surface shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
            <Bus className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-2xl text-transit-on-surface">Verify your email</h1>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            Enter the 6-digit code sent to your DIU email
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="verify-email">
              DIU Email
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                id="verify-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`${fieldClass} pr-4 pl-10`}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="verify-code">
              Verification code
            </label>
            <input
              id="verify-code"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              title="6-digit code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className={`${fieldClass} px-4 tracking-widest`}
              required
            />
          </div>

          {error && <p className="text-sm text-transit-error">{error}</p>}
          {info && <p className="text-sm text-transit-on-surface-variant">{info}</p>}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {submitting ? 'Checking code...' : 'Verify and sign in'}
          </Button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || !email.trim()}
          className="mt-4 w-full text-center text-sm text-transit-primary hover:underline disabled:opacity-60"
        >
          {resending ? 'Sending...' : 'Resend code'}
        </button>

        <p className="mt-6 text-center text-sm text-transit-on-surface-variant">
          <Link to="/login" className="text-transit-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
