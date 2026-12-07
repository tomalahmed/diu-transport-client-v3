import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { motion } from 'motion/react';
import { Bus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function GoogleCallback() {
  const { exchangeGoogle } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) {
      setError('Google sign-in did not complete. Try again.');
      return undefined;
    }

    let active = true;
    exchangeGoogle(code)
      .then((user) => {
        if (!active) return;
        navigate(user.profileComplete === false ? '/complete-profile' : '/tracking', { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Google sign-in failed');
      });

    return () => {
      active = false;
    };
  }, [exchangeGoogle, navigate, searchParams]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4">
      <motion.div
        className="w-full max-w-md rounded-2xl border border-transit-outline-variant/30 bg-transit-surface p-8 text-center text-transit-on-surface shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-transit-primary/10">
          <Bus className="h-7 w-7 text-transit-primary" />
        </div>
        <h1 className="text-2xl text-transit-on-surface">
          {error ? 'Google sign-in failed' : 'Signing you in'}
        </h1>
        <p className="mt-2 text-sm text-transit-on-surface-variant">
          {error || 'Checking your DIU Google account.'}
        </p>
        {error && (
          <Link to="/login" className="mt-6 inline-block text-sm text-transit-primary hover:underline">
            Back to sign in
          </Link>
        )}
      </motion.div>
    </div>
  );
}
