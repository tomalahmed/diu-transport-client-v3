/** Shared admin command-center presentation classes (transit tokens). */

/** Dashboard `/admin` is exact-only; nested admin routes use prefix match. */
export function isAdminNavActive(pathname: string, path: string): boolean {
  if (path === '/admin') {
    return pathname === '/admin' || pathname === '/admin/';
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

export const adminPageShellClass =
  'bg-transit-bg text-transit-on-surface';

export const adminPageHeaderClass = 'mb-8';

export const adminEyebrowClass =
  'mb-2 font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-primary uppercase';

export const adminTitleClass = 'mb-2 text-3xl font-semibold tracking-tight text-transit-on-surface';

export const adminSubtitleClass = 'text-sm text-transit-on-surface-variant';

export const adminCardClass =
  'rounded-2xl border border-transit-outline-variant/40 bg-transit-surface shadow-sm';

export const adminCardRimClass =
  'rounded-2xl border border-transit-outline-variant/40 bg-transit-surface shadow-sm';

export const adminCardPaddingClass = 'p-6';

export const adminTableWrapClass =
  'overflow-x-auto rounded-2xl border border-transit-outline-variant/40 bg-transit-surface shadow-sm';

export const adminTableClass = 'w-full min-w-[640px] text-left text-sm';

export const adminTableHeadClass =
  'bg-transit-surface-low font-mono text-[11px] font-semibold tracking-wider text-transit-on-surface-variant uppercase';

export const adminTableHeadCellClass = 'px-4 py-3';

export const adminTableRowClass =
  'border-t border-transit-outline-variant/30 transition-colors hover:bg-transit-surface-high/60';

export const adminTableCellClass = 'px-4 py-3 text-transit-on-surface';

export const adminFieldClass =
  'w-full rounded-lg border border-transit-outline-variant/50 bg-transit-surface-low px-4 py-2 text-transit-on-surface placeholder:text-transit-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-transit-primary';

export const adminLabelClass = 'mb-2 block text-sm text-transit-on-surface-variant';

export const adminMonoClass = 'font-mono tabular-nums tracking-wide';

export const adminBadgeBaseClass =
  'inline-block rounded-full px-3 py-1 text-xs font-medium';

/** Local status chips (emerald / amber / crimson / cyan) with dual-mode surfaces. */
export const adminStatusChipClass = {
  success:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  danger: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  info: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300',
  neutral: 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-transit-on-surface-variant',
} as const;

export const adminModalOverlayClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';

export const adminModalPanelClass =
  'max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-transit-outline-variant/40 bg-transit-surface text-transit-on-surface shadow-2xl';

export const adminModalHeaderClass = 'border-b border-transit-outline-variant/40 p-6';

export const adminModalFooterClass =
  'flex justify-end gap-3 border-t border-transit-outline-variant/40 p-6';

export const adminIconActionClass =
  'rounded-xl p-2 text-transit-primary transition-colors hover:bg-transit-primary/10';

export const adminIconDangerClass =
  'rounded-xl p-2 text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-300';
