import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { GraduationCap, IdCard, Mail, User } from 'lucide-react';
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

const ROLES = [
  { value: 'student', label: 'Student', icon: GraduationCap },
  { value: 'teacher', label: 'Teacher', icon: IdCard },
] as const;

export function StudentRegister() {
  const { register, isAuthenticated, isPortalUser, user, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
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
    <AuthPortal
      chip="6-Digit Email Verification"
      title="Create your account"
      description="Use your DIU email. We will send a 6-digit code before you can sign in."
      railIntro={(
        <AuthRailHeadline title="Verify once, ride every route.">
          Register with your university ID and institutional email to unlock priority seat booking and route alerts.
        </AuthRailHeadline>
      )}
      railCard={(
        <div className="flex flex-col gap-3 rounded-[8px] border border-white/15 bg-white/10 p-4">
          <span className="text-xs font-semibold tracking-[0.2px] text-white/90">Verification Steps</span>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#A73A00] font-mono text-[13px] text-white">1</span>
              <span className="text-xs text-white/90">Enter your @diu.edu.bd email</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 font-mono text-[13px] text-white">2</span>
              <span className="text-xs text-white/80">Confirm 6-digit verification code</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 font-mono text-[13px] text-white">3</span>
              <span className="text-xs text-white/80">Book seats & track buses live</span>
            </div>
          </div>
        </div>
      )}
    >
      <form id="register-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1.5" htmlFor="register-name">
          <span className={authLabelClass}>Full name</span>
          <span className="relative flex items-center">
            <User className="pointer-events-none absolute left-3 h-5 w-5 text-[#434655]" aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              className={`${authInputClass} pr-3.5 pl-10`}
              required
            />
          </span>
        </label>

        <div className="flex flex-col gap-1.5">
          <label className="flex flex-col gap-1.5" htmlFor="register-email">
            <span className={authLabelClass}>DIU email</span>
            <span className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-3 h-5 w-5 text-[#434655]" aria-hidden="true" />
              <input
                id="register-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@diu.edu.bd"
                aria-describedby="register-email-hint"
                className={`${authInputClass} pr-3.5 pl-10`}
                required
              />
            </span>
          </label>
          <span id="register-email-hint" className="text-xs text-[#434655]">Must end with @diu.edu.bd</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={authLabelClass}>I am a</span>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((option) => {
              const selected = role === option.value;
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  aria-pressed={selected}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-4 py-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037B0] ${
                    selected
                      ? 'border-[#0037B0] bg-[#0037B0]/10 text-[#0037B0]'
                      : 'border-[#C4C5D7] bg-[#F3F2FE] text-[#1A1B23] hover:border-[#0037B0] hover:bg-[#0037B0]/5'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-sm font-semibold tracking-[0.1px]">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5" htmlFor="register-id">
            <span className={authLabelClass}>ID</span>
            <input
              id="register-id"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              pattern="\d{6,20}"
              title="6 to 20 digits, no dashes"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              placeholder="2011512345"
              aria-describedby="register-id-hint"
              className={`${authInputClass} px-3.5 font-mono text-[13px]`}
              required
            />
            <span id="register-id-hint" className="text-xs text-[#434655]">6 to 20 digits, no dashes</span>
          </label>

          <label className="flex flex-col gap-1.5" htmlFor="register-phone">
            <span className={authLabelClass}>Phone</span>
            <input
              id="register-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              pattern="01\d{9}"
              title="11 digits starting with 01"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01711123456"
              aria-describedby="register-phone-hint"
              className={`${authInputClass} px-3.5 font-mono text-[13px]`}
              required
            />
            <span id="register-phone-hint" className="text-xs text-[#434655]">11 digits starting with 01</span>
          </label>
        </div>

        <AuthPasswordField
          id="register-password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a strong password"
          minLength={8}
          describedBy="register-password-hint"
        />

        {error && <p role="alert" className={authAlertClass}>{error}</p>}

        <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
          {submitting ? 'Sending code...' : 'Create account'}
        </button>
      </form>

      <AuthDivider />
      <GoogleSignInButton />

      <p className="text-center text-sm text-[#434655]">
        Already have an account?
        <Link to="/login" className="ml-1 text-sm font-semibold text-[#0037B0] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthPortal>
  );
}
