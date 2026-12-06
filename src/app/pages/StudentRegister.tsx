import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Bus, Lock, Mail, User } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

export function StudentRegister() {
  const { register, isAuthenticated, isPortalUser, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated && isPortalUser) {
    return <Navigate to="/tracking" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    if (role !== 'student' && role !== 'teacher') {
      setError('Role must be student or teacher');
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
          <h1 className="text-2xl text-transit-on-surface">Student/Teacher Registration</h1>
          <p className="mt-2 text-sm text-transit-on-surface-variant">
            Create an account with your DIU email to track buses and get alerts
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
                className={`${fieldClass} pr-4 pl-10`}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-transit-on-surface">DIU Email</label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-transit-on-surface-variant" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={`${fieldClass} pr-4 pl-10`}
                placeholder="name@diu.edu.bd"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-role">
              Role
            </label>
            <select
              id="register-role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className={`${fieldClass} px-4`}
              required
            >
              <option value="">Select role</option>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-id">
                ID
              </label>
              <input
                id="register-id"
                type="text"
                inputMode="numeric"
                pattern="\d{6,20}"
                title="6 to 20 digits"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                className={`${fieldClass} px-4`}
                placeholder="2011512345"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="register-phone">
                Phone
              </label>
              <input
                id="register-phone"
                type="text"
                inputMode="numeric"
                pattern="01\d{9}"
                title="11 digits starting with 01"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className={`${fieldClass} px-4`}
                placeholder="01711123456"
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
                className={`${fieldClass} pr-4 pl-10`}
                minLength={8}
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
