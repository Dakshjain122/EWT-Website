import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { cn } from '@/lib/utils';

interface ScrollBlurLineProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Halo-style scroll-linked depth reveal per headline line:
 * GPU-composited opacity + subtle Y drift (no per-pixel blur rasterization stalls).
 */
export function ScrollBlurLine({ children, className }: ScrollBlurLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.14, 0.8, 0.94, 1],
    reduced ? [1, 1, 1, 1, 1] : [0.18, 1, 1, 0.35, 0.14],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.16, 0.8, 1],
    reduced ? [0, 0, 0, 0] : [26, 0, 0, -24],
  );

  return (
    <motion.span
      ref={ref}
      style={{ opacity, y }}
      className={cn('block will-change-[transform,opacity]', className)}
    >
      {children}
    </motion.span>
  );
}
