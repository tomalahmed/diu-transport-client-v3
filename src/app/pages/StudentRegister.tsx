import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { motion } from 'motion/react';
import { Bus, Lock, Mail, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

export function StudentRegister() {
  const { register, isAuthenticated, isStudent, loading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && isStudent) {
    return <Navigate to="/tracking" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await register({ name, email, password, studentId, phone });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 py-12">
      <motion.div
        className="w-full max-w-lg rounded-2xl border border-transit-outline-variant/30 bg-transit-surface p-8 text-transit-on-surface shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
            <Bus className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-2xl text-transit-on-surface">Student Registration</h1>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            Create an account to track buses and get alerts
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm text-transit-on-surface">Full Name</label>
            <div className="relative">
              <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 pr-4 pl-10 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary"
                required
              />
            </div>
          </div>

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

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface">Student ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                className="w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-4 py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary"
                placeholder="201-15-12345"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-4 py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary"
                placeholder="+880 1711-123456"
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
                minLength={6}
                required
              />
            </div>
          </div>

          {error && <p className="text-sm text-transit-error">{error}</p>}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-transit-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className="text-transit-primary hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
