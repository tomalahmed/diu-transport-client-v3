import { motion, useReducedMotion } from 'motion/react';
import { cn } from './ui/utils';

const logo = new URL('../../assets/logo.png', import.meta.url).href;

type LoadingScreenProps = {
  label?: string;
  variant?: 'fullscreen' | 'section';
  className?: string;
};

export function LoadingScreen({
  label = 'Loading…',
  variant = 'section',
  className,
}: LoadingScreenProps) {
  const reduceMotion = useReducedMotion();
  const fullscreen = variant === 'fullscreen';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden',
        fullscreen
          ? 'fixed inset-0 z-[100] bg-transit-bg'
          : 'min-h-[40vh] w-full py-12',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-transit-primary/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-28 right-1/4 h-56 w-56 rounded-full bg-transit-secondary-container/15 blur-3xl"
        aria-hidden
      />

      <motion.div
        className="relative flex flex-col items-center gap-5"
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <div className="relative flex h-20 w-20 items-center justify-center">
          {!reduceMotion && (
            <motion.span
              className="absolute inset-0 rounded-2xl bg-transit-primary/15"
              animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.2, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden
            />
          )}
          <motion.div
            className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-transit-outline-variant/40 bg-transit-surface shadow-md"
            animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <img src={logo} alt="" className="h-10 w-10 object-contain" />
          </motion.div>
        </div>

        <div className="text-center">
          <p className="font-label-caps text-[11px] font-semibold tracking-[0.14em] text-transit-primary uppercase">
            DIU Transport
          </p>
          <p className="mt-2 text-sm font-medium text-transit-on-surface-variant">{label}</p>
        </div>

        <div
          className="relative h-1 w-40 overflow-hidden rounded-full bg-transit-surface-high"
          aria-hidden
        >
          <motion.div
            className="absolute inset-y-0 w-1/2 rounded-full bg-gradient-to-r from-transit-primary/20 via-transit-primary to-transit-primary/20"
            animate={
              reduceMotion
                ? { opacity: 0.7 }
                : { x: ['-100%', '200%'] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 1.25, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        </div>
      </motion.div>

      <span className="sr-only">{label}</span>
    </div>
  );
}
