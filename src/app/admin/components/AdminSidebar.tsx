import { Link, useLocation } from 'react-router';
import { ChevronLeft, House, LogOut } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../components/ui/utils';
import { adminNavGroups } from '../nav';
import { isAdminNavActive } from '../ui';

const logo = new URL('../../../assets/logo.png', import.meta.url).href;

const labelClass =
  'overflow-hidden whitespace-nowrap text-sm font-medium transition-all duration-300 ease-out';

export function AdminSidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'A';

  return (
    <>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex h-full w-72 shrink-0 flex-col border-r border-transit-outline-variant/40 bg-transit-surface text-transit-on-surface transition-[width,transform] duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:static lg:translate-x-0',
          collapsed ? 'lg:w-[4.75rem]' : 'lg:w-64',
        )}
      >
        <div className={cn('flex items-center gap-3 border-b border-transit-outline-variant/40 px-4 py-5', collapsed && 'lg:justify-center lg:px-3')}>
          <Link to="/admin" onClick={onCloseMobile} className="flex min-w-0 items-center gap-3">
            <img src={logo} alt="" className="h-10 w-10 shrink-0 rounded-xl" />
            <span className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <span className="block truncate text-base font-semibold tracking-tight">Admin Panel</span>
              <span className="block font-mono text-[10px] tracking-[0.12em] text-transit-on-surface-variant uppercase">
                DIU Transport
              </span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 overflow-x-hidden overflow-y-auto px-2 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Admin">
          {adminNavGroups.map((group) => (
            <div key={group.label} className="mb-2">
              <p className={cn(
                'px-3 pt-3 pb-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-transit-on-surface-variant uppercase',
                collapsed && 'lg:sr-only',
              )}>
                {group.label}
              </p>
              {collapsed && <div className="mx-auto my-2 hidden h-px w-6 bg-transit-outline-variant/50 lg:block" />}
              <div className="flex flex-col gap-1">
                {group.items.map((item) => {
                  const isActive = isAdminNavActive(location.pathname, item.path);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={item.name}
                      onClick={onCloseMobile}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-200',
                        collapsed && 'lg:justify-center lg:gap-0 lg:px-0',
                        isActive
                          ? 'text-transit-on-primary'
                          : 'text-transit-on-surface-variant hover:bg-transit-surface-high hover:text-transit-on-surface',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="admin-nav-active"
                          className="absolute inset-0 rounded-xl bg-transit-primary shadow-[0_8px_18px_rgba(0,55,176,0.22)]"
                          transition={{ type: 'spring', bounce: 0.16, duration: 0.45 }}
                        />
                      )}
                      <span className={cn(
                        'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                        isActive ? 'bg-white/20 text-white' : item.tint,
                      )}>
                        <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <span className={cn(labelClass, 'relative z-10 min-w-0', collapsed ? 'lg:max-w-0 lg:opacity-0' : 'max-w-[10rem] opacity-100')}>
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className={cn('space-y-2 border-t border-transit-outline-variant/40 p-3', collapsed && 'lg:px-2')}>
          {user && (
            <div className={cn(
              'flex items-center gap-3 rounded-xl border border-transit-outline-variant/30 bg-transit-surface-low px-2.5 py-2',
              collapsed && 'lg:justify-center lg:px-0',
            )}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-transit-primary text-sm font-semibold text-transit-on-primary">
                {initial}
              </span>
              <span className={cn('min-w-0', collapsed && 'lg:hidden')}>
                <span className="block truncate text-sm font-medium">{user.name}</span>
                <span className="block truncate font-mono text-[11px] text-transit-on-surface-variant">{user.email}</span>
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => logout()}
            title="Logout"
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-xl border border-transit-outline-variant/50 bg-transit-surface px-3 py-2 text-sm font-medium text-transit-on-surface transition-colors hover:bg-transit-surface-high',
              collapsed && 'lg:h-10 lg:w-10 lg:px-0',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={cn(collapsed && 'lg:sr-only')}>Logout</span>
          </button>

          <Link
            to="/"
            title="Back to website"
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-xl bg-transit-primary px-3 py-2 text-sm font-medium text-transit-on-primary transition-colors hover:bg-transit-primary-container',
              collapsed && 'lg:h-10 lg:w-10 lg:px-0',
            )}
          >
            <House className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={cn(collapsed && 'lg:sr-only')}>Back to website</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-16 -right-3 hidden h-7 w-7 items-center justify-center rounded-full border border-transit-outline-variant/50 bg-transit-surface text-transit-on-surface shadow-sm transition-colors hover:bg-transit-surface-high lg:flex"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform duration-300', collapsed && 'rotate-180')} />
        </button>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          aria-label="Close admin menu"
          onClick={onCloseMobile}
        />
      )}
    </>
  );
}
