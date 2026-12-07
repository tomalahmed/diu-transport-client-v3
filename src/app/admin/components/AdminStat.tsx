import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../components/ui/utils';
import { adminMonoClass } from '../ui';
import { AdminCard } from './AdminCard';

export function AdminStat({
  label,
  value,
  icon: Icon,
  tint = 'bg-transit-primary/10 text-transit-primary',
  valueClass,
}: {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  tint?: string;
  valueClass?: string;
}) {
  return (
    <AdminCard className="h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={cn('text-2xl font-semibold tracking-tight', adminMonoClass, valueClass)}>
            {value}
          </div>
          <div className="mt-1 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
            {label}
          </div>
        </div>
        {Icon ? (
          <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', tint)}>
            <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </span>
        ) : null}
      </div>
    </AdminCard>
  );
}
