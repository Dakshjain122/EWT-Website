import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookLogo } from '@/components/BookLogo';
import { useSnapshot } from '@/hooks/useSnapshot';
import { safeGetStorage, safeSetStorage } from '@/lib/utils';

const STORAGE_KEY = 'ewt_open_book_cover_seen_v1';

interface CoverPeelProps {
  onComplete: () => void;
}

/**
 * Single signature opening moment: cloth cover leaf hinges cleanly off the 12px left seam
 * (750ms, rotateY -102deg, cubic-bezier(0.2, 0, 0, 1)). Always offers a visible Skip button
 * and bypasses immediately under prefers-reduced-motion.
 */
export function CoverPeel({ onComplete }: CoverPeelProps) {
  const snapshot = useSnapshot();
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'check' | 'peeling' | 'done'>('check');

  useEffect(() => {
    const alreadySeen = safeGetStorage(STORAGE_KEY) === '1';
    if (alreadySeen || prefersReduced) {
      safeSetStorage(STORAGE_KEY, '1');
      setPhase('done');
      onComplete();
      return;
    }

    setPhase('peeling');
    const timer = window.setTimeout(() => {
      safeSetStorage(STORAGE_KEY, '1');
      setPhase('done');
      onComplete();
    }, 820);

    return () => window.clearTimeout(timer);
  }, [onComplete, prefersReduced]);

  function handleSkip() {
    safeSetStorage(STORAGE_KEY, '1');
    setPhase('done');
    onComplete();
  }

  if (phase !== 'peeling') return null;

  return (
    <div
      className="book-stage fixed inset-0 z-[90] flex items-stretch overflow-hidden bg-transparent"
      role="dialog"
      aria-label="Opening The Open Book cover"
    >
      <button
        type="button"
        onClick={handleSkip}
        className="btn-press fixed right-5 top-5 z-[95] inline-flex min-h-[44px] items-center rounded-[2px] border border-paper/50 bg-cloth px-4 font-mono-label text-[13px] text-paper hover:border-brass hover:text-brass"
      >
        Skip
      </button>

      <motion.div
        initial={{ rotateY: 0 }}
        animate={{ rotateY: -102 }}
        transition={{ duration: 0.75, ease: [0.2, 0, 0, 1] }}
        className="book-cover-leaf flex h-full w-full flex-col justify-between bg-cloth px-8 py-12 text-paper sm:px-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-0 left-0 top-0 w-3 border-r border-brass/40 bg-cloth"
        />

        <div className="flex items-center gap-3 pl-3">
          <BookLogo inverted className="h-11" />
        </div>

        <div className="max-w-2xl pl-3">
          <p className="font-mono-label text-[13px] text-brass">Vol. {snapshot.site.volume} · Issue {snapshot.epiphany.volume}</p>
          <p className="mt-4 font-display text-[clamp(3.25rem,8vw,6.75rem)] leading-[0.94] tracking-[-0.035em] text-paper">
            {snapshot.site.book}
          </p>
          <p className="mt-5 max-w-md text-[18px] leading-snug text-paper/85">
            {snapshot.site.tagline}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-paper/20 pl-3 pt-5 font-mono-label text-[13px] text-paper/80">
          <span>{snapshot.site.motto}</span>
          <span>Mumbai 400101</span>
        </div>
      </motion.div>
    </div>
  );
}
