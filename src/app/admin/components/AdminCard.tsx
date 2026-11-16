import type { ReactNode } from 'react';
import { cn } from '../../components/ui/utils';
import { adminCardClass, adminCardPaddingClass, adminCardRimClass } from '../ui';

interface AdminCardProps {
  children: ReactNode;
  className?: string;
  /** Cyan top rim for command-center emphasis */
  rim?: boolean;
  padded?: boolean;
}

export function AdminCard({ children, className, rim = false, padded = true }: AdminCardProps) {
  return (
    <div className={cn(rim ? adminCardRimClass : adminCardClass, padded && adminCardPaddingClass, className)}>
      {children}
    </div>
  );
}
