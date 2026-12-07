import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Bus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

const CODE_LENGTH = 6;

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

export function VerifyEmail() {
  const { verifyEmail, resendVerification, isAuthenticated, isPortalUser, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [digits, setDigits] = useState<string[]>(() => Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to="/tracking" replace />;
  }

  function focusBox(index: number) {
    inputs.current[index]?.focus();
  }

  function applyDigits(next: string[], focusIndex: number) {
    setDigits(next);
    focusBox(Math.min(focusIndex, CODE_LENGTH - 1));
  }

  function handleDigitChange(index: number, raw: string) {
    const numbers = raw.replace(/\D/g, '');
    if (!numbers) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    const next = [...digits];
    const chars = numbers.slice(0, CODE_LENGTH - index).split('');
    chars.forEach((char, offset) => {
      next[index + offset] = char;
    });
    applyDigits(next, index + chars.length);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      const next = [...digits];
      next[index - 1] = '';
      applyDigits(next, index - 1);
    }
    if (event.key === 'ArrowLeft' && index > 0) focusBox(index - 1);
    if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) focusBox(index + 1);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const numbers = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!numbers) return;
    event.preventDefault();
    const next = Array(CODE_LENGTH).fill('');
    numbers.split('').forEach((char, index) => {
      next[index] = char;
    });
    applyDigits(next, numbers.length);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = digits.join('');
    if (code.length !== CODE_LENGTH) {
      setError('Enter the 6-digit code from your email');
      return;
    }

    setSubmitting(true);
    setError(null);
    setInfo(null);

    try {
      await verifyEmail(email.trim(), code);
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
      setCooldown(60);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not send a verification code';
      setError(message);
      if (message.toLowerCase().includes('wait')) setCooldown(60);
    } finally {
      setResending(false);
    }
  }

  const address = email.trim();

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
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-transit-primary/10">
              <Bus className="h-7 w-7 text-transit-primary" />
            </div>
            <h1 className="text-2xl text-transit-on-surface">Check your email</h1>
            <p className="mt-2 text-sm text-transit-on-surface-variant">
              {address
                ? `Enter the 6-digit code sent to ${address}. It expires in 15 minutes.`
                : 'Enter the DIU email you registered and the 6-digit code.'}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="verify-email">
                DIU email
              </label>
              <input
                id="verify-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`${fieldClass} px-4`}
                required
              />
            </div>

            <div>
              <p className="mb-2 text-sm text-transit-on-surface" id="verify-code-label">
                Verification code
              </p>
              <div className="grid grid-cols-6 gap-2" role="group" aria-labelledby="verify-code-label">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(node) => {
                      inputs.current[index] = node;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    aria-label={`Digit ${index + 1}`}
                    maxLength={index === 0 ? CODE_LENGTH : 1}
                    value={digit}
                    onChange={(event) => handleDigitChange(index, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={handlePaste}
                    className="h-12 rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low text-center text-lg text-transit-on-surface focus:outline-none focus:ring-2 focus:ring-transit-primary"
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-transit-on-surface-variant">
                Check the inbox and spam folder for that address.
              </p>
            </div>

            {error && <p className="text-sm text-transit-error">{error}</p>}
            {info && <p className="text-sm text-transit-on-surface-variant">{info}</p>}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
            >
              {submitting ? 'Checking code...' : 'Verify and sign in'}
            </Button>
          </form>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0 || !address}
            className="mt-4 w-full text-center text-sm text-transit-primary hover:underline disabled:opacity-60"
          >
            {resending
              ? 'Sending...'
              : cooldown > 0
                ? `Resend code in ${cooldown}s`
                : 'Resend code'}
          </button>

          <p className="mt-6 text-center text-sm text-transit-on-surface-variant">
            <Link to="/login" className="text-transit-primary hover:underline">
              Back to sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
