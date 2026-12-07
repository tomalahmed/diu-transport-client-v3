import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, Bus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';

const fieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher' },
] as const;

export function CompleteProfile() {
  const { user, loading, isPortalUser, completeProfile } = useAuth();
  const [role, setRole] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.profileComplete !== false && isPortalUser) {
    return <Navigate to="/tracking" replace />;
  }

  if (user.profileComplete !== false) {
    return <Navigate to="/login" replace />;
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
      await completeProfile({ role, studentId, phone });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile');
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
            <h1 className="text-2xl text-transit-on-surface">Finish your account</h1>
            <p className="mt-2 text-sm text-transit-on-surface-variant">
              Signed in as {user.email}. Choose Student or Teacher, then add your ID and phone.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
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
                <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="profile-id">
                  ID
                </label>
                <input
                  id="profile-id"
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
                <label className="mb-2 block text-sm text-transit-on-surface" htmlFor="profile-phone">
                  Phone
                </label>
                <input
                  id="profile-phone"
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

            {error && <p className="text-sm text-transit-error">{error}</p>}

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-transit-primary text-transit-on-primary hover:bg-transit-primary-container"
            >
              {submitting ? 'Saving...' : 'Continue'}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
