/**
 * DIU Bus Assistant — where the floating chat may appear.
 *
 * UX rule: show only on pages where students naturally ask about
 * routes, schedules, live buses, or corridor planning.
 * Hide on auth, admin, form-heavy, and static/info pages.
 *
 * See: docs/BUS_ASSISTANT_UX.md
 */

/** Exact pathnames where the floating assistant is allowed. */
export const ASSISTANT_VISIBLE_PATHS = [
  '/',
  '/routes',
  '/schedule',
  '/tracking',
  '/booking',
] as const;

export type AssistantVisiblePath = (typeof ASSISTANT_VISIBLE_PATHS)[number];

export function shouldShowBusAssistant(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, '') || '/';
  return (ASSISTANT_VISIBLE_PATHS as readonly string[]).includes(path);
}
