import type { ReactNode } from 'react';
import { cn } from '../../components/ui/utils';
import {
  adminEyebrowClass,
  adminPageHeaderClass,
  adminSubtitleClass,
  adminTitleClass,
} from '../ui';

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
  return (
    <div
      className={cn(
        adminPageHeaderClass,
        actions && 'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div>
        {eyebrow ? <p className={adminEyebrowClass}>{eyebrow}</p> : null}
        <h1 className={adminTitleClass}>{title}</h1>
        {description ? <p className={adminSubtitleClass}>{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
