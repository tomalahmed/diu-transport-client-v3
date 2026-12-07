import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Bus, Lock, Mail, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher' },
] as const;

export function StudentRegister() {
  const { register, isAuthenticated, isPortalUser, user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && user?.profileComplete === false) {
    return <Navigate to="/complete-profile" replace />;
  }

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to="/tracking" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    if (role !== 'student' && role !== 'teacher') {
      setError('Choose Student or Teacher');
      setSubmitting(false);
      return;
    }

    try {
      await register({ name, email, password, studentId, phone, role });
      navigate(`/verify-email?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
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
          className="w-full max-w-lg rounded-2xl border border-transit-outline-variant/30 bg-transit-surface p-6 text-transit-on-surface shadow-2xl sm:p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-transit-primary/10">
              <Bus className="h-7 w-7 text-transit-primary" />
            </div>
            <h1 className="text-2xl text-transit-on-surface">Create your account</h1>
            <p className="mt-2 text-sm text-transit-on-surface-variant">
              Use your DIU email. We will send a 6-digit code before you can sign in.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-name">
                Full name
              </label>
              <div className="relative">
                <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={`${fieldClass} pr-4 pl-10`}
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-email">
                DIU email
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`${fieldClass} pr-4 pl-10`}
                  placeholder="name@diu.edu.bd"
                  required
                />
              </div>
              <p className="mt-1 text-xs text-transit-on-surface-variant">Must end with @diu.edu.bd</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-transit-on-surface">I am a</p>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((option) => {
                  const selected = role === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                        selected
                          ? 'border-transit-primary bg-transit-primary/10 text-transit-on-surface'
                          : 'border-transit-outline-variant/40 bg-transit-surface-low text-transit-on-surface-variant hover:bg-transit-surface-high'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-id">
                  ID
                </label>
                <input
                  id="register-id"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="\d{6,20}"
                  title="6 to 20 digits"
                  value={studentId}
                  onChange={(event) => setStudentId(event.target.value)}
                  className={`${fieldClass} px-4`}
                  placeholder="2011512345"
                  required
                />
                <p className="mt-1 text-xs text-transit-on-surface-variant">6 to 20 digits, no dashes</p>
              </div>
              <div>
                <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-phone">
                  Phone
                </label>
                <input
                  id="register-phone"
                  type="text"
                  inputMode="numeric"
                  autoComplete="tel"
                  pattern="01\d{9}"
                  title="11 digits starting with 01"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className={`${fieldClass} px-4`}
                  placeholder="01711123456"
                  required
                />
                <p className="mt-1 text-xs text-transit-on-surface-variant">11 digits starting with 01</p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-password">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
                <input
                  id="register-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${fieldClass} pr-4 pl-10`}
                  minLength={8}
                  required
                />
              </div>
              <p className="mt-1 text-xs text-transit-on-surface-variant">At least 8 characters</p>
            </div>

            {error && <p className="text-sm text-transit-error">{error}</p>}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
            >
              {submitting ? 'Sending code...' : 'Create account'}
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
    </div>
  );
}
