import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { cn } from '@/lib/utils';

interface ScrollBlurLineProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Halo-style scroll-linked depth-of-field blur per headline line:
 * each line pulls razor sharp across the reading zone and smoothly blurs
 * out (opacity + blur + subtle Y drift) as it enters or leaves the viewport.
 */
export function ScrollBlurLine({ children, className }: ScrollBlurLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const blur = useTransform(
    scrollYProgress,
    [0, 0.14, 0.78, 0.92, 1],
    reduced
      ? ['blur(0px)', 'blur(0px)', 'blur(0px)', 'blur(0px)', 'blur(0px)']
      : ['blur(10px)', 'blur(0px)', 'blur(0px)', 'blur(9px)', 'blur(13px)'],
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.8, 0.94, 1],
    reduced ? [1, 1, 1, 1, 1] : [0.22, 1, 1, 0.35, 0.14],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.16, 0.8, 1],
    reduced ? [0, 0, 0, 0] : [26, 0, 0, -24],
  );

  return (
    <motion.span
      ref={ref}
      style={{ filter: blur, opacity, y }}
      className={cn('block will-change-[transform,filter,opacity]', className)}
    >
      {children}
    </motion.span>
  );
}
