'use client';

// Full-bleed editorial hero driven by a filmstrip (adapted from @crafterui on 21st.dev).
// Every card shares one top edge. The focused card unfurls to full height while
// its neighbours stay clipped to half, and changing focus re-grades the backdrop
// to that frame's hue. All geometry derives from one ResizeObserver measurement.
import * as React from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HeroCarouselItem {
  /** Stable key; falls back to the index. */
  id?: string | number;
  /** Headline for the active slide. Newlines become separate reveal lines. */
  title: string;
  /** Image URL, used both in the card and as the graded background. */
  image: string;
  /** Accessible description for the active image. */
  alt?: string;
  /** Byline printed beside the headline, e.g. "TCET-EWT · EPIPHANY P.41". */
  credit?: string;
  /** Right-aligned facts, e.g. ["1 OCT 2026", "GATEWAY OF INDIA", "MU"]. */
  meta?: string[];
  /** Optional route linked from the active CTA chip. */
  href?: string;
  /** Optional CTA label for the active slide. */
  ctaLabel?: string;
  /** CSS colour the background is graded to. */
  accent?: string;
}

export interface HeroCarouselProps {
  /** Slides, in strip order. */
  items: HeroCarouselItem[];
  /** Focused slide when controlled. */
  index?: number;
  /** Focused slide on mount when uncontrolled. */
  defaultIndex?: number;
  /** Fires on every focus change, from any input. */
  onIndexChange?: (index: number) => void;
  /** Wordmark in the middle of the top bar. */
  brand?: React.ReactNode;
  /** Renders the "Back" control when provided. */
  onBack?: () => void;
  /** Renders the "Menu" control when provided. */
  onMenu?: () => void;
  /** Extra top padding to clear fixed site navbars (e.g. 76px). */
  topOffsetPx?: number;
  /** Advance on a timer. Pauses on hover, drag and focus. */
  autoplay?: boolean;
  /** Milliseconds between autoplay steps. */
  autoplayDelay?: number;
  /** Extra classes for the stage. */
  className?: string;
}

const CARD_H = 0.30; // active card height / stage height
const CARD_AR = 0.78; // active card is ~3:4 editorial portrait
const GAP = 0.042; // gap / card width
const STRIP_TOP = 0.50; // strip's shared top edge down the stage
const TITLE = 0.072; // headline cap size / stage height
const LABEL = 0.0155; // small mono label / stage height (clamped >= 13px for readability)
const PAD = 0.036; // page gutter / stage width
const RAIL = 0.22; // progress rail width / stage width

const WHEEL_THRESHOLD = 60;
const WHEEL_COOLDOWN = 420;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

export function HeroCarousel({
  items,
  index: controlled,
  defaultIndex = 0,
  onIndexChange,
  brand,
  onBack,
  onMenu,
  topOffsetPx = 0,
  autoplay = false,
  autoplayDelay = 4600,
  className,
}: HeroCarouselProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [uncontrolled, setUncontrolled] = React.useState(defaultIndex);
  const [dragging, setDragging] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const reduced = Boolean(useReducedMotion());

  const last = items.length - 1;
  const index = clamp(controlled ?? uncontrolled, 0, Math.max(0, last));

  const go = React.useCallback(
    (next: number) => {
      const clamped = clamp(next, 0, Math.max(0, last));
      if (controlled === undefined) setUncontrolled(clamped);
      if (clamped !== index) onIndexChange?.(clamped);
    },
    [controlled, index, last, onIndexChange],
  );

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const read = () => setBox({ w: stage.clientWidth, h: stage.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const isMobile = box.w > 0 && box.w < 640;
  const fullH = clamp(box.h * CARD_H, 160, 320);
  const halfH = fullH / 2;
  const cardW = fullH * CARD_AR;
  const gap = Math.max(6, Math.round(cardW * GAP));
  const step = cardW + gap;
  const pad = Math.max(16, Math.round(box.w * PAD));
  const labelSize = isMobile ? 11.5 : Math.max(13, Math.round(box.h * LABEL));
  const titleSize = isMobile
    ? clamp(Math.round(box.w * 0.068), 22, 34)
    : clamp(Math.min(Math.round(box.h * TITLE), Math.round(box.w * 0.056)), 32, 72);

  const xFor = React.useCallback(
    (i: number) => box.w / 2 - (i * step + cardW / 2),
    [box.w, step, cardW],
  );
  const x = useMotionValue(0);
  const target = xFor(index);

  const swing = reduced
    ? { duration: 0 }
    : { duration: 0.65, ease: 'easeOut' as const };
  const spring = reduced
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 34, mass: 0.9 };

  React.useEffect(() => {
    if (dragging) return;
    const run = animate(x, target, spring);
    return () => run.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, dragging, reduced, x]);

  // Wheel & trackpad with clean scroll-chaining at both ends (no scroll trap).
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let acc = 0;
    let until = 0;

    const onWheel = (e: WheelEvent) => {
      // Only hijack horizontal gestures on desktop/trackpad so vertical page scroll stays effortless.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const delta = e.deltaX;
      const stuck = (delta > 0 && index === last) || (delta < 0 && index === 0);
      if (stuck) {
        acc = 0;
        return;
      }
      e.preventDefault();
      const now = e.timeStamp;
      if (now < until) return;
      acc += delta;
      if (Math.abs(acc) < WHEEL_THRESHOLD) return;
      go(index + Math.sign(acc));
      acc = 0;
      until = now + WHEEL_COOLDOWN;
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [go, index, last]);

  React.useEffect(() => {
    if (!autoplay || paused || dragging || items.length < 2) return;
    const id = window.setTimeout(
      () => go(index === last ? 0 : index + 1),
      autoplayDelay,
    );
    return () => window.clearTimeout(id);
  }, [autoplay, autoplayDelay, dragging, go, index, items.length, last, paused]);

  const active = items[index];
  if (!active) return null;

  const lines = active.title.split('\n');
  const accent = active.accent ?? '#F26B45';

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured chapter drives"
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowLeft: index - 1,
          ArrowRight: index + 1,
          Home: 0,
          End: last,
        };
        if (!(e.key in keys)) return;
        e.preventDefault();
        go(keys[e.key]!);
      }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'relative h-full min-h-[540px] w-full overflow-hidden bg-espresso text-white select-none',
        'outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60',
        className,
      )}
    >
      {/* Background: active photo blown up and re-hued to its accent */}
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={swing}
        >
          <motion.img
            src={active.image}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover object-[50%_22%]"
            initial={{ scale: reduced ? 1.18 : 1.32 }}
            animate={{ scale: 1.18 }}
            transition={reduced ? { duration: 0 } : { duration: 6, ease: 'linear' }}
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: accent, mixBlendMode: 'color' }}
          />
          <div
            className="absolute inset-0 opacity-60"
            style={{ backgroundColor: accent, mixBlendMode: 'multiply' }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Flat legibility scrim (no CSS gradient, no grain) */}
      <div aria-hidden="true" className="absolute inset-0 bg-black/38" />

      {/* Optional top cluster */}
      {(onBack || brand || onMenu) && (
        <div
          className="absolute inset-x-0 z-10 flex items-center justify-center"
          style={{
            top: topOffsetPx + Math.max(16, box.h * 0.025),
            gap: `${Math.max(20, box.w * 0.06)}px`,
          }}
        >
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="opacity-90 transition-opacity hover:opacity-100"
              style={{ fontSize: labelSize }}
            >
              <span aria-hidden="true">↖</span> Back
            </button>
          ) : null}
          {brand ? (
            <div
              className="font-mono-label font-medium uppercase tracking-[0.14em] text-white/95"
              style={{ fontSize: labelSize }}
            >
              {brand}
            </div>
          ) : null}
          {onMenu ? (
            <button
              type="button"
              onClick={onMenu}
              className="opacity-90 transition-opacity hover:opacity-100"
              style={{ fontSize: labelSize }}
            >
              Menu <span aria-hidden="true">☰</span>
            </button>
          ) : null}
        </div>
      )}

      {/* Headline block just above the strip's top edge */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex flex-col justify-end"
        style={{
          height: `${STRIP_TOP * 100}%`,
          paddingLeft: pad,
          paddingRight: pad,
          paddingBottom: Math.round(box.h * 0.032),
        }}
      >
        <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-end gap-x-[4vw] gap-y-3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h2
              key={index}
              className="max-w-full font-poster font-black uppercase leading-[0.86] tracking-[-0.01em] text-white"
              style={{ fontSize: titleSize }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
            >
              {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: 0.56,
                            delay: i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
          </AnimatePresence>

          {active.credit ? (
            <motion.p
              key={`credit-${index}`}
              className="font-mono-label text-white/85"
              style={{ fontSize: labelSize }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              {active.credit}
            </motion.p>
          ) : null}

          {active.meta?.length ? (
            <div
              className="ml-auto flex flex-wrap items-end"
              style={{ gap: `${Math.max(14, box.w * 0.03)}px` }}
            >
              {active.meta.map((fact, i) => (
                <motion.span
                  key={`${index}-${fact}`}
                  className="font-mono-label whitespace-nowrap text-white/90"
                  style={{ fontSize: labelSize }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.9, y: 0 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: 0.42, delay: 0.1 + i * 0.05 }
                  }
                >
                  {fact}
                </motion.span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Filmstrip: shared top edge, active card unfurls to full height */}
      <div
        className="absolute inset-x-0 z-10"
        style={{ top: `${STRIP_TOP * 100}%`, height: fullH }}
      >
        <motion.div
          className="flex items-start"
          style={{ gap, x, cursor: dragging ? 'grabbing' : 'grab' }}
          drag="x"
          dragMomentum={false}
          dragElastic={0.08}
          dragConstraints={{ left: xFor(last), right: xFor(0) }}
          onDragStart={() => setDragging(true)}
          onDragEnd={(_, info) => {
            setDragging(false);
            const thrown = x.get() + info.velocity.x * 0.12;
            go(Math.round((box.w / 2 - thrown - cardW / 2) / step));
          }}
        >
          {items.map((item, i) => (
            <motion.button
              key={item.id ?? i}
              type="button"
              aria-label={item.title.replace(/\n/g, ' ')}
              aria-current={i === index}
              onClick={() => go(i)}
              className="relative shrink-0 overflow-hidden rounded-none bg-black/25 ring-1 ring-white/15"
              style={{ width: cardW }}
              animate={{ height: i === index ? fullH : halfH }}
              transition={spring}
            >
              <img
                src={item.image}
                alt={i === index ? item.alt ?? item.title.replace(/\n/g, ' ') : ''}
                aria-hidden={i !== index || undefined}
                draggable={false}
                decoding="async"
                loading="lazy"
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 24%' }}
              />
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 bg-black"
                animate={{ opacity: i === index ? 0 : 0.24 }}
                transition={spring}
              />
            </motion.button>
          ))}
        </motion.div>
      </div>

      {/* Bottom rail + active CTA link */}
      <div
        className="absolute z-20 flex items-end justify-between gap-2.5 sm:gap-4"
        style={{
          left: pad,
          right: pad,
          bottom: Math.max(20, box.h * 0.036),
        }}
      >
        <div style={{ width: isMobile ? 76 : Math.max(140, Math.min(280, box.w * RAIL)) }}>
          <div
            className="flex justify-between font-mono-label tabular-nums text-white/90"
            style={{ fontSize: labelSize }}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>{String(items.length).padStart(2, '0')}</span>
          </div>
          <div className="relative mt-2 h-[2px] w-full bg-white/30">
            <motion.div
              className="absolute inset-y-0 bg-white"
              style={{ width: `${100 / items.length}%` }}
              animate={{ left: `${(index / items.length) * 100}%` }}
              transition={spring}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous featured drive"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-white/30 bg-black/25 text-white transition-colors hover:bg-white hover:text-espresso disabled:opacity-35 sm:min-h-[40px] sm:min-w-[40px]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === last}
            aria-label="Next featured drive"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-white/30 bg-black/25 text-white transition-colors hover:bg-white hover:text-espresso disabled:opacity-35 sm:min-h-[40px] sm:min-w-[40px]"
          >
            →
          </button>
          {active.href && (
            <Link
              to={active.href}
              className="ml-0.5 inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white px-3.5 text-[13px] font-medium text-espresso transition-transform active:scale-[0.98] hover:bg-cream sm:ml-1 sm:min-h-[40px] sm:gap-1.5 sm:px-4 sm:text-[14px]"
            >
              <span>{active.ctaLabel ?? 'Read chapter'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default HeroCarousel;
