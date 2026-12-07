import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Bus, Eye, EyeOff, Lock } from 'lucide-react';
import { googleSignInUrl } from '../lib/api';

export const authLabelClass = 'text-xs font-semibold tracking-[0.2px] text-[#1A1B23]';

export const authInputClass =
  'w-full rounded-[8px] border border-[#C4C5D7] bg-[#F3F2FE] py-2.5 text-sm text-[#1A1B23] placeholder:text-[#434655]/60 transition-colors duration-150 focus:border-[#0037B0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0037B0]/20';

export const authPrimaryButtonClass =
  'inline-flex w-full items-center justify-center rounded-[8px] bg-[#0037B0] px-5 py-2.5 text-sm font-semibold tracking-[0.1px] text-white shadow-sm transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70';

export const authAlertClass =
  'rounded-[8px] border border-[#BA1A1A]/40 bg-[#FFDAD6] px-3.5 py-2.5 text-sm text-[#93000A]';

const headlineClass = 'text-[28px] leading-[34px] font-bold tracking-[-0.25px] text-balance';
const headlineStyle = { fontFamily: '"Radio Canada Big", sans-serif' };

export function AuthPortal({
  chip,
  title,
  description,
  railIntro,
  railCard,
  children,
}: {
  chip: string;
  title: string;
  description: string;
  railIntro: ReactNode;
  railCard: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="page-stage flex min-h-screen flex-col justify-between gap-8 bg-[#FAF8FF] p-6 text-[#1A1B23] antialiased [background-image:radial-gradient(rgba(29,78,216,0.08)_1px,transparent_1px)] [background-size:24px_24px] [color-scheme:light] lg:p-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C4C5D7] bg-white px-4 py-2 text-xs font-semibold tracking-[0.2px] text-[#1A1B23] transition-colors duration-150 hover:bg-[#F3F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037B0]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Back to website
        </Link>

        <div className="hidden items-center gap-2 rounded-full border border-[#C4C5D7] bg-white px-3 py-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-[#EA580C]" />
          <span className="text-xs font-semibold tracking-[0.2px] text-[#434655]">{chip}</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl">
        <article className="grid grid-cols-1 overflow-hidden rounded-[12px] border border-[#C4C5D7] bg-white shadow-sm lg:grid-cols-12">
          <aside className="flex flex-col justify-between gap-8 bg-[#0037B0] p-8 text-white lg:col-span-5">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                  <Bus className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-base font-semibold">DIU Transit</span>
              </div>
              <div className="flex flex-col gap-2">{railIntro}</div>
            </div>

            <div className="flex flex-col gap-4">
              {railCard}
              <p className="text-xs text-white/70">
                Daffodil International University • Transport Portal
              </p>
            </div>
          </aside>

          <section className="flex flex-col gap-6 p-8 lg:col-span-7 lg:p-10">
            <header className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C4C5D7]/60 bg-[#F3F2FE] lg:hidden">
                <Bus className="h-5 w-5 text-[#0037B0]" aria-hidden="true" />
              </div>
              <h1 className={`${headlineClass} text-[#1A1B23]`} style={headlineStyle}>{title}</h1>
              <p className="text-pretty text-sm text-[#434655]">{description}</p>
            </header>
            {children}
          </section>
        </article>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center">
        <p className="text-xs text-[#434655]">
          Protected by DIU Institutional Auth • Support: transport@diu.edu.bd
        </p>
      </footer>
    </div>
  );
}

export function AuthRailHeadline({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <h2 className={`${headlineClass} text-white`} style={headlineStyle}>{title}</h2>
      <p className="text-pretty text-sm text-white/80">{children}</p>
    </>
  );
}

export function AuthDivider() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-[#C4C5D7]" />
      <span className="text-xs text-[#434655]">or</span>
      <div className="h-px flex-1 bg-[#C4C5D7]" />
    </div>
  );
}

export function GoogleSignInButton() {
  return (
    <a
      href={googleSignInUrl}
      className="inline-flex w-full items-center justify-center gap-2.5 rounded-[8px] border border-[#C4C5D7] bg-white px-5 py-2.5 text-sm font-semibold tracking-[0.1px] text-[#1A1B23] transition-colors duration-150 hover:bg-[#F3F2FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037B0] focus-visible:ring-offset-2"
    >
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#EA4335" d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.39 0 3.41 2.67 1.48 6.56l3.68 2.85C6.02 6.84 8.76 5 12 5z" />
        <path fill="#4285F4" d="M23.64 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.54c-.28 1.5-1.14 2.77-2.42 3.62l3.73 2.89c2.18-2.01 3.79-4.97 3.79-8.75z" />
        <path fill="#FBBC05" d="M5.16 14.59A7.19 7.19 0 0 1 4.78 12c0-.9.16-1.77.38-2.59L1.48 6.56A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.48 5.44l3.68-2.85z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.73-2.89c-1.07.72-2.44 1.15-4.21 1.15-3.24 0-5.98-1.84-6.84-4.41l-3.68 2.85C3.41 21.33 7.39 24 12 24z" />
      </svg>
      Sign in with Google
    </a>
  );
}

export function AuthPasswordField({
  id,
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
  minLength?: number;
  describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5" htmlFor={id}>
        <span className={authLabelClass}>Password</span>
        <span className="relative flex items-center">
          <Lock className="pointer-events-none absolute left-3 h-5 w-5 text-[#434655]" aria-hidden="true" />
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            autoComplete={autoComplete}
            placeholder={placeholder}
            minLength={minLength}
            aria-describedby={describedBy}
            className={`${authInputClass} pr-11 pl-10`}
            required
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label="Toggle password visibility"
            className="absolute right-1 inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[#434655] transition-colors duration-150 hover:bg-[#EDEDF9] hover:text-[#1A1B23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037B0]"
          >
            {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
          </button>
        </span>
      </label>
      {describedBy && (
        <span id={describedBy} className="text-xs text-[#434655]">
          At least 8 characters
        </span>
      )}
    </div>
  );
}
