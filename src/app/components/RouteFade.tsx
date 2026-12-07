import type { ReactNode } from 'react';
import { useLocation } from 'react-router';

export function RouteFade({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="route-enter">
      {children}
    </div>
  );
}
