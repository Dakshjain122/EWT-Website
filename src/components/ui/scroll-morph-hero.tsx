'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { cn } from '@/lib/utils';

export interface ScrollMorphItem {
  src: string;
  alt: string;
  title: string;
  meta?: string;
  to?: string;
}

export interface ScrollMorphHeroProps {
  items: ScrollMorphItem[];
  introTitle?: string;
  introSubtitle?: string;
  arcTitle?: string;
  arcDescription?: string;
  className?: string;
  id?: string;
  headingId?: string;
}

const DEFAULT_FALLBACK_WIDTH = 72;
const DEFAULT_FALLBACK_HEIGHT = 100;
const MOBILE_CARD_WIDTH = 44;
const MOBILE_CARD_HEIGHT = 62;

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Deterministic seeded pseudo-random so SSR/renders stay stable and jitter-free. */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface MorphCardProps {
  item: ScrollMorphItem;
  index: number;
  width: number;
  height: number;
  target: {
    x: number;
    y: number;
    rotation: number;
    scale: number;
    opacity: number;
  };
  reduced: boolean;
}

function MorphCard({
  item,
  index,
  width,
  height,
  target,
  reduced,
}: MorphCardProps) {
  const cardBody = (
    <motion.div
      className="relative h-full w-full"
      style={{ transformStyle: 'preserve-3d' }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.55, type: 'spring', stiffness: 260, damping: 22 }
      }
      whileHover={reduced ? undefined : { rotateY: 180 }}
    >
      {/* Front Face */}
      <div
        className="absolute inset-0 h-full w-full overflow-hidden rounded-[12px] border border-espresso/10 bg-oat shadow-[0_6px_22px_rgba(31,11,8,0.12)]"
        style={{ backfaceVisibility: 'hidden' }}
      >
        <img
          src={item.src}
          alt={item.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover object-[50%_20%]"
        />
        <div className="absolute inset-0 bg-espresso/8 transition-colors group-hover:bg-transparent" />
      </div>

      {/* Back Face (editorial EWT flip) */}
      <div
        className="absolute inset-0 flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[12px] border border-coral/40 bg-espresso p-2 text-center text-cream shadow-[0_8px_26px_rgba(31,11,8,0.22)]"
        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
      >
        {item.meta && (
          <p className="font-mono-label text-[9px] uppercase tracking-[0.12em] text-coral">
            {item.meta}
          </p>
        )}
        <p className="mt-1 line-clamp-3 text-[10px] font-semibold leading-tight text-cream sm:text-[11px]">
          {item.title}
        </p>
        <span className="mt-1.5 font-mono-label text-[8px] uppercase tracking-[0.1em] text-cream/70">
          Open →
        </span>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      animate={{
        x: target.x,
        y: target.y,
        rotate: target.rotation,
        scale: target.scale,
        opacity: target.opacity,
      }}
      transition={
        reduced
          ? { duration: 0 }
          : { type: 'spring', stiffness: 120, damping: 22, mass: 0.65 }
      }
      style={{
        position: 'absolute',
        width,
        height,
        transformStyle: 'preserve-3d',
        perspective: '1000px',
        zIndex: Math.round(10 + (1 - Math.abs(target.x) / 900) * 10) + (index % 2),
      }}
      className="group cursor-pointer will-change-transform"
    >
      {item.to ? (
        <Link
          to={item.to}
          aria-label={`${item.title}${item.meta ? ` (${item.meta})` : ''}`}
          className="block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
        >
          {cardBody}
        </Link>
      ) : (
        cardBody
      )}
    </motion.div>
  );
}

/**
 * Scroll Morph Hero (adapted from @prashantsom75 on 21st.dev for TCET-EWT):
 * Uses real page scroll (sticky stage + useScroll) instead of wheel-trapping so
 * Lenis, trackpads, touch, and keyboard navigation all scroll seamlessly.
 * Stages: scattered collage -> aligned strip -> circular wheel -> bottom arc gallery.
 */
export function ScrollMorphHero({
  items,
  introTitle = 'This semester at EWT.',
  introSubtitle = 'Scroll to unfold the archive',
  arcTitle = 'Every Saturday, in print.',
  arcDescription = 'Real photographs pulled straight from Epiphany Vol. 8.1. Hover any frame to flip for its citation, or tap to open the chapter.',
  className,
  id,
  headingId,
}: ScrollMorphHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [progress, setProgress] = useState(0);
  const [parallaxX, setParallaxX] = useState(0);

  const visibleItems = useMemo(() => items.slice(0, 20), [items]);
  const total = visibleItems.length;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => {
      setBox({ width: el.clientWidth, height: el.clientHeight });
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.0005,
  });

  useEffect(() => {
    if (reduced) {
      setProgress(0.62);
      return;
    }
    return smoothProgress.on('change', setProgress);
  }, [smoothProgress, reduced]);

  // Subtle horizontal pointer parallax on desktop
  const mouseX = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 45, damping: 20 });

  useEffect(() => {
    if (reduced) return;
    const el = stageRef.current;
    if (!el) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      mouseX.set(norm * 65);
    };
    const handleLeave = () => mouseX.set(0);
    el.addEventListener('pointermove', handleMove);
    el.addEventListener('pointerleave', handleLeave);
    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
    };
  }, [mouseX, reduced]);

  useEffect(() => {
    if (reduced) return;
    return smoothMouseX.on('change', setParallaxX);
  }, [smoothMouseX, reduced]);

  // Deterministic scatter positions
  const scatterPositions = useMemo(
    () =>
      visibleItems.map((_, i) => ({
        x: (seededRandom(i * 3 + 1) - 0.5) * 980,
        y: (seededRandom(i * 3 + 2) - 0.5) * 620,
        rotation: (seededRandom(i * 3 + 3) - 0.5) * 110,
        scale: 0.72,
        opacity: 0.85,
      })),
    [visibleItems],
  );

  // Morph stage timings along scroll progress [0..1]
  // 0.00 -> 0.10 : scatter -> horizontal line
  // 0.10 -> 0.24 : line -> circular photo wheel
  // 0.24 -> 0.36 : pure held circular photo wheel (crisp pause!)
  // 0.36 -> 0.58 : circle -> bottom rainbow arc
  // 0.58 -> 1.00 : sweep across the bottom arc to browse every frame
  const tLine = smoothstep(0.0, 0.10, progress);
  const tCircle = smoothstep(0.10, 0.24, progress);
  const tArc = smoothstep(0.36, 0.58, progress);
  const arcSweep = clamp01((progress - 0.58) / 0.42);

  const isMobile = box.width > 0 && box.width < 768;
  const cardW = isMobile ? MOBILE_CARD_WIDTH : DEFAULT_FALLBACK_WIDTH;
  const cardH = isMobile ? MOBILE_CARD_HEIGHT : DEFAULT_FALLBACK_HEIGHT;
  const stageW = box.width || 1200;
  const stageH = box.height || 760;

  // Headline opacities
  const introOpacity = useTransform(smoothProgress, [0.08, 0.2, 0.35, 0.45], [0, 1, 1, 0]);
  const arcOpacity = useTransform(smoothProgress, [0.46, 0.6], [0, 1]);
  const arcY = useTransform(smoothProgress, [0.46, 0.6], [20, 0]);

  return (
    <section
      id={id}
      ref={sectionRef}
      aria-labelledby={headingId}
      className={cn(
        'relative w-full bg-cream text-espresso',
        reduced ? 'h-[92svh] min-h-[600px]' : 'h-[260vh] lg:h-[300vh]',
        className,
      )}
    >
      <div
        ref={stageRef}
        className={cn(
          'flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-cream',
          reduced ? 'relative' : 'sticky top-0',
        )}
      >
        {/* Phase A: Circle headline */}
        <motion.div
          style={reduced ? { opacity: 0 } : { opacity: introOpacity }}
          className="pointer-events-none absolute top-1/2 z-0 flex -translate-y-1/2 flex-col items-center px-5 text-center"
        >
          <p className="font-mono-label text-[11px] text-brass-ink sm:text-[13px]">
            Epiphany Vol. 8.1
          </p>
          <h2
            id={headingId}
            className="mt-1.5 max-w-[9.5ch] font-display text-[clamp(1.35rem,3.4vw,2.75rem)] font-medium leading-[1.04] tracking-[-0.03em] text-espresso sm:mt-2 sm:max-w-[11ch]"
          >
            {introTitle}
          </h2>
          <p className="mt-2 max-w-[18ch] font-mono-label text-[11px] leading-snug text-ink-2 sm:mt-3 sm:max-w-none sm:text-[13px]">
            {introSubtitle} ↓
          </p>
        </motion.div>

        {/* Phase B: Sweeping Arc headline */}
        <motion.div
          style={reduced ? { opacity: 1, y: 0 } : { opacity: arcOpacity, y: arcY }}
          className="pointer-events-none absolute top-[10%] z-20 flex max-w-[680px] flex-col items-center px-5 text-center sm:top-[12%]"
        >
          <span className="inline-flex items-center rounded-full bg-oat px-3.5 py-1 font-mono-label text-[13px] text-espresso">
            {total} verified frames
          </span>
          <h2 className="mt-4 font-display text-[clamp(2rem,4.4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.03em] text-espresso">
            {arcTitle}
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-2 sm:text-[16px]">
            {arcDescription}
          </p>
        </motion.div>

        {/* Morphed 20-card stage */}
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ perspective: '1000px' }}
        >
          {visibleItems.map((item, i) => {
            const scatter = scatterPositions[i] ?? { x: 0, y: 0, rotation: 0, scale: 0.7, opacity: 0.85 };

            // 1. Line geometry (centered, responsive gap)
            const lineStep = isMobile ? cardW * 0.56 : cardW * 0.76;
            const lineX = (i - (total - 1) / 2) * lineStep;
            const linePos = {
              x: lineX,
              y: 0,
              rotation: 0,
              scale: 0.92,
              opacity: 1,
            };

            // 2. Circle geometry (generous inner clearance around the headline)
            const circleRadius = isMobile
              ? Math.min(stageW * 0.4, stageH * 0.28, 160)
              : Math.min(stageW * 0.34, stageH * 0.35, 308);
            const circleAngle = (i / Math.max(1, total)) * 360 - 90;
            const circleRad = (circleAngle * Math.PI) / 180;
            const circlePos = {
              x: Math.cos(circleRad) * circleRadius,
              y: Math.sin(circleRad) * circleRadius,
              rotation: circleAngle + 90,
              scale: isMobile ? 0.92 : 1,
              opacity: 1,
            };

            // 3. Bottom Rainbow Arc geometry
            const baseRadius = Math.min(stageW, stageH * 1.45);
            const arcRadius = baseRadius * (isMobile ? 1.56 : 1.08);
            const arcApexY = stageH * (isMobile ? 0.08 : 0.14);
            const arcCenterY = arcApexY + arcRadius;

            const spreadAngle = isMobile ? 128 : 138;
            const startAngle = -90 - spreadAngle / 2;
            const stepAngle = total > 1 ? spreadAngle / (total - 1) : 0;
            const boundedSweep = -arcSweep * spreadAngle * (isMobile ? 0.56 : 0.36) + spreadAngle * 0.14;
            const currentArcAngle = startAngle + i * stepAngle + boundedSweep;
            const arcRad = (currentArcAngle * Math.PI) / 180;
            const arcPos = {
              x: Math.cos(arcRad) * arcRadius + parallaxX,
              y: Math.sin(arcRad) * arcRadius + arcCenterY,
              rotation: currentArcAngle + 90,
              scale: isMobile ? 1.42 : 2.05,
              opacity: 1,
            };

            // Chained interpolation across stages
            const p1 = {
              x: lerp(scatter.x, linePos.x, tLine),
              y: lerp(scatter.y, linePos.y, tLine),
              rotation: lerp(scatter.rotation, linePos.rotation, tLine),
              scale: lerp(scatter.scale, linePos.scale, tLine),
              opacity: lerp(scatter.opacity, linePos.opacity, tLine),
            };
            const p2 = {
              x: lerp(p1.x, circlePos.x, tCircle),
              y: lerp(p1.y, circlePos.y, tCircle),
              rotation: lerp(p1.rotation, circlePos.rotation, tCircle),
              scale: lerp(p1.scale, circlePos.scale, tCircle),
              opacity: lerp(p1.opacity, circlePos.opacity, tCircle),
            };
            const target = {
              x: lerp(p2.x, arcPos.x, tArc),
              y: lerp(p2.y, arcPos.y, tArc),
              rotation: lerp(p2.rotation, arcPos.rotation, tArc),
              scale: lerp(p2.scale, arcPos.scale, tArc),
              opacity: lerp(p2.opacity, arcPos.opacity, tArc),
            };

            return (
              <MorphCard
                key={`${item.src}-${i}`}
                item={item}
                index={i}
                width={cardW}
                height={cardH}
                target={target}
                reduced={reduced}
              />
            );
          })}
        </div>

        {/* Quiet bottom hint + jump link (clears mobile floating nav dock) */}
        <div className="pointer-events-auto absolute inset-x-0 bottom-24 z-20 flex items-center justify-center gap-4 px-5 md:bottom-6">
          <Link
            to="/epiphany"
            className="inline-flex min-h-[40px] items-center rounded-full border border-espresso/15 bg-cream/95 px-5 font-mono-label text-[13px] font-medium text-espresso shadow-[0_4px_14px_rgba(31,11,8,0.08)] transition-colors hover:border-coral hover:bg-coral hover:text-espresso"
          >
            Open all 50 pages →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default ScrollMorphHero;
