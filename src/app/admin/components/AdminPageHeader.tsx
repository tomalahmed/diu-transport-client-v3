import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { cn } from '../../components/ui/utils';
import { currentAdminNav } from '../nav';
import { adminEyebrowClass } from '../ui';

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
  className?: string;
}

export function AdminPageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: AdminPageHeaderProps) {
  const { pathname } = useLocation();
  const nav = currentAdminNav(pathname);
  const Icon = nav.icon;

  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 rounded-2xl border border-transit-outline-variant/40 bg-transit-surface p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', nav.tint)}>
          <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          {eyebrow ? <p className={adminEyebrowClass}>{eyebrow}</p> : null}
          <h1 className="text-2xl font-semibold tracking-tight text-transit-on-surface sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 max-w-2xl text-sm text-transit-on-surface-variant">{description}</p>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3 [&_button]:rounded-xl [&_button]:bg-transit-primary [&_button]:text-transit-on-primary [&_button]:shadow-sm [&_button]:hover:bg-transit-primary-container">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
