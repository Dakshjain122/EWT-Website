import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SourceChip } from '@/components/SourceChip';
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogImage,
  MorphingDialogTrigger,
} from '@/components/ui/morphing-dialog';
import type { JourneyChapter, JourneyPhoto, JourneyReel } from '@/data/yearJourney';
import { cn } from '@/lib/utils';

const tiltRafMap = new WeakMap<HTMLElement, number>();

const applyTilt = (e: MouseEvent<HTMLElement>, maxDeg = 7) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = e.currentTarget;
  const clientX = e.clientX;
  const clientY = e.clientY;
  const prev = tiltRafMap.get(el);
  if (prev) cancelAnimationFrame(prev);
  tiltRafMap.set(
    el,
    requestAnimationFrame(() => {
      tiltRafMap.delete(el);
      const r = el.getBoundingClientRect();
      const px = (clientX - r.left) / r.width - 0.5;
      const py = (clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${(px * maxDeg * 2).toFixed(2)}deg) rotateX(${(-py * maxDeg * 2).toFixed(2)}deg) translateZ(14px)`;
    }),
  );
};

const resetTilt = (e: MouseEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const prev = tiltRafMap.get(el);
  if (prev) {
    cancelAnimationFrame(prev);
    tiltRafMap.delete(el);
  }
  el.style.transform = '';
};

function LazyReelCard({ reel, accent }: { reel: JourneyReel; accent: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const reduced = Boolean(useReducedMotion());

  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap || reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (playing) {
            void video.play().catch(() => {});
          }
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [playing, reduced]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={(e) => applyTilt(e, 5)}
      onMouseLeave={resetTilt}
      className="group relative overflow-hidden rounded-[22px] border border-[#F5EFE2]/18 bg-[#12100E] shadow-[0_24px_64px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out will-change-transform"
    >
      <div className="relative aspect-[9/14] w-full max-h-[420px] bg-black sm:aspect-[4/5] sm:max-h-[540px]">
        <video
          ref={videoRef}
          src={reel.src}
          poster={reel.poster}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover object-center"
        />

        {/* Top filmstrip label */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-[0.08em] text-[#141210]"
            style={{ backgroundColor: accent }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#141210]" aria-hidden="true" />
            {reel.label}
          </span>
          {reel.durationHint && (
            <span className="rounded-full bg-[#0E0D0C]/80 px-2.5 py-1 font-mono-label text-[11px] text-[#F5EFE2]/85">
              {reel.durationHint}
            </span>
          )}
        </div>

        {/* Bottom reel controls */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? `Pause ${reel.label}` : `Play ${reel.label}`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#F5EFE2]/25 bg-[#0E0D0C]/85 px-3.5 font-mono-label text-[12px] text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2] hover:text-[#141210]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute reel' : 'Mute reel'}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#F5EFE2]/25 bg-[#0E0D0C]/85 text-[#F5EFE2] transition-colors hover:bg-[#F5EFE2] hover:text-[#141210]"
          >
            {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
}

function LightboxPhotoCard({
  photo,
  aspectClass = 'aspect-[4/3]',
  className,
}: {
  photo: JourneyPhoto;
  aspectClass?: string;
  className?: string;
}) {
  return (
    <MorphingDialog transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
      <MorphingDialogTrigger
        ariaLabel={`Enlarge photo: ${photo.caption || photo.alt}`}
        className={cn(
          'group block w-full cursor-zoom-in overflow-hidden rounded-[18px] border border-[#F5EFE2]/16 bg-[#171412] p-2 shadow-[0_14px_38px_rgba(0,0,0,0.34)] transition-transform duration-300 ease-out will-change-transform',
          className,
        )}
      >
        <div
          onMouseMove={(e) => applyTilt(e, 6)}
          onMouseLeave={resetTilt}
          className={cn('relative w-full overflow-hidden rounded-[12px] bg-[#1F1B18]', aspectClass)}
        >
          <MorphingDialogImage
            src={photo.src}
            alt={photo.alt}
            className={cn(
              'h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]',
              photo.focusClass ?? 'object-[50%_20%]',
            )}
          />
        </div>
        {photo.caption && (
          <p className="mt-2 truncate px-1 text-left font-mono-label text-[11.5px] text-[#F5EFE2]/72">
            {photo.caption}
          </p>
        )}
      </MorphingDialogTrigger>

      <MorphingDialogContainer>
        <MorphingDialogContent className="relative max-w-4xl overflow-hidden rounded-[22px] border border-[#F5EFE2]/20 bg-[#141210] p-3 text-[#F5EFE2]">
          <MorphingDialogImage
            src={photo.src}
            alt={photo.alt}
            className="max-h-[82vh] w-full rounded-[14px] object-contain"
          />
          {photo.caption && (
            <p className="px-2 pt-3 font-mono-label text-[13px] text-[#F5EFE2]/80">
              {photo.caption}
            </p>
          )}
          <MorphingDialogClose className="absolute right-5 top-5 rounded-full bg-[#F5EFE2] px-4 py-1.5 font-mono-label text-[12.5px] font-medium text-[#141210]" />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}

interface YearChapterSpreadProps {
  chapter: JourneyChapter;
  onActive?: (id: string) => void;
}

export function YearChapterSpread({ chapter, onActive }: YearChapterSpreadProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const mediaY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [36, -36]);
  const copyY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [18, -18]);
  const giantNumX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-30, 30]);
  // Halo-style 3D come-and-go choreography (GPU compositor-only transform + opacity)
  const stageRotateX = useTransform(scrollYProgress, [0, 0.22, 0.78, 1], reduced ? [0, 0, 0, 0] : [8, 0, 0, -6]);
  const stageScale = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], reduced ? [1, 1, 1, 1] : [0.94, 1, 1, 0.95]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.14, 0.84, 1], reduced ? [1, 1, 1, 1] : [0.22, 1, 1, 0.28]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !onActive) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onActive(chapter.id);
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [chapter.id, onActive]);

  const hasReel = Boolean(chapter.reel);
  const isReelLeft = chapter.layout === 'reel-left';
  const isGallerySpread = chapter.layout === 'gallery-spread';
  const titleFontClass = 'font-poster uppercase text-[clamp(2.15rem,5.2vw,4.75rem)] leading-[0.88] tracking-[-0.015em]';

  const copyBlock = (
    <motion.div
      style={{ y: copyY }}
      initial={reduced ? undefined : { opacity: 0, y: 28 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 flex w-full min-w-0 flex-col items-start gap-4 overflow-hidden rounded-[22px] border border-[#F5EFE2]/14 bg-[#0D0B0A]/90 p-5 shadow-[0_20px_56px_rgba(0,0,0,0.42)] sm:gap-5 sm:p-8 lg:p-9"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className="inline-flex min-h-[28px] items-center rounded-full px-3.5 font-mono-label text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#141210]"
          style={{ backgroundColor: chapter.accent }}
        >
          Ch. {chapter.num} · {chapter.month}
        </span>
        <span className="inline-flex min-h-[28px] items-center rounded-full border border-[#F5EFE2]/20 bg-[#171412] px-3.5 font-mono-label text-[11.5px] text-[#F5EFE2]/86 tabular-nums">
          {chapter.date}
        </span>
      </div>

      <h3
        id={`${chapter.id}-heading`}
        className={cn(
          'w-full max-w-full break-words text-[#F5EFE2] [overflow-wrap:anywhere]',
          titleFontClass,
        )}
      >
        {chapter.title}
      </h3>

      <p
        className="max-w-[36ch] font-display text-[clamp(1.12rem,1.65vw,1.34rem)] font-bold leading-[1.28] tracking-[-0.02em]"
        style={{ color: chapter.accent }}
      >
        {chapter.tagline}
      </p>

      <p className="max-w-[54ch] text-[15.5px] leading-[1.68] text-[#F5EFE2]/84 sm:text-[16.5px]">
        {chapter.story}
      </p>

      {chapter.quote && (
        <blockquote
          className="max-w-[46ch] border-l-[3px] pl-4 font-hand text-[21px] leading-[1.3] text-[#F5EFE2]/90"
          style={{ borderColor: chapter.accent }}
        >
          &ldquo;{chapter.quote.text}&rdquo;
          <footer className="mt-1.5 font-mono-label text-[11.5px] text-[#F5EFE2]/64">
            {chapter.quote.by}
          </footer>
        </blockquote>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        {chapter.highlights.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#F5EFE2]/16 bg-[#F5EFE2]/6 px-3 py-1 font-mono-label text-[11.5px] text-[#F5EFE2]/84"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <Link
          to={chapter.route}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold text-[#141210] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
          style={{ backgroundColor: chapter.accent }}
        >
          <span>{chapter.ctaLabel ?? 'Read full chapter'}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <SourceChip
          tone="dark"
          source={chapter.pageRef}
          label={`[${chapter.pageRef.includes('p.') ? chapter.pageRef.slice(chapter.pageRef.indexOf('p.')) : 'Archive'}]`}
          epiphanyPage={chapter.epiphanyPage}
          note={`${chapter.location} · Partner: ${chapter.partner}.`}
        />
      </div>
    </motion.div>
  );

  return (
    <article
      ref={ref}
      id={chapter.id}
      aria-labelledby={`${chapter.id}-heading`}
      style={{ perspective: '1400px' }}
      className="relative overflow-x-clip border-t border-[#F5EFE2]/12 py-12 sm:py-20 lg:py-36"
    >
      {/* Monumental kinetic background chapter numeral — bold & clearly legible behind media */}
      <motion.span
        aria-hidden="true"
        style={{
          x: giantNumX,
          color: chapter.accent,
          WebkitTextStroke: '2px rgba(245, 239, 226, 0.28)',
        }}
        className="pointer-events-none absolute right-4 top-2 z-[2] select-none font-poster text-[clamp(8.5rem,24vw,20rem)] font-black leading-[0.82] tracking-[-0.03em] opacity-55 lg:right-10"
      >
        {chapter.num}
      </motion.span>

      <motion.div
        style={{
          rotateX: stageRotateX,
          scale: stageScale,
          opacity: stageOpacity,
        }}
        className="spread relative z-10 origin-center will-change-[transform,opacity]"
      >
        {isGallerySpread ? (
          <div className="space-y-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="min-w-0 lg:col-span-6">
                {copyBlock}
              </div>
              <div className="min-w-0 lg:col-span-6">
                {chapter.photos[0] && (
                  <motion.div style={{ y: mediaY }}>
                    <LightboxPhotoCard photo={chapter.photos[0]} aspectClass="aspect-[4/3]" />
                  </motion.div>
                )}
              </div>
            </div>

            {chapter.photos.length > 1 && (
              <div
                className={cn(
                  'grid grid-cols-2 gap-4 sm:gap-5',
                  chapter.photos.slice(1).length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-2',
                )}
              >
                {chapter.photos.slice(1).map((photo) => (
                  <LightboxPhotoCard key={photo.src} photo={photo} aspectClass="aspect-[4/3]" />
                ))}
              </div>
            )}
          </div>
        ) : hasReel && chapter.reel ? (
          <div className="space-y-10">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className={cn('min-w-0 lg:col-span-6', isReelLeft ? 'lg:order-2' : 'lg:order-1')}>
                {copyBlock}
              </div>

              <motion.div
                style={{ y: mediaY }}
                className={cn('mx-auto w-full min-w-0 max-w-[400px] lg:col-span-5 lg:max-w-none', isReelLeft ? 'lg:order-1' : 'lg:order-2 lg:col-start-8')}
              >
                <LazyReelCard reel={chapter.reel} accent={chapter.accent} />
              </motion.div>
            </div>

            {/* Contact sheet photo strip for this chapter (every single Drive photo lives here!) */}
            {chapter.photos.length > 0 && (
              <div
                className={cn(
                  'grid gap-4 sm:gap-5',
                  chapter.photos.length >= 6
                    ? 'grid-cols-2 md:grid-cols-4'
                    : chapter.photos.length >= 4
                      ? 'grid-cols-2 lg:grid-cols-4'
                      : 'grid-cols-1 sm:grid-cols-3',
                )}
              >
                {chapter.photos.map((photo) => (
                  <LightboxPhotoCard
                    key={photo.src}
                    photo={photo}
                    aspectClass={chapter.photos.length >= 6 ? 'aspect-[4/3]' : 'aspect-[16/11]'}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* split-collage variant */
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-6">
              {copyBlock}
            </div>

            <motion.div style={{ y: mediaY }} className="min-w-0 lg:col-span-6">
              <div className="grid gap-4 sm:grid-cols-12 sm:gap-4">
                {chapter.photos[0] && (
                  <div className="sm:col-span-12">
                    <LightboxPhotoCard photo={chapter.photos[0]} aspectClass="aspect-[16/10]" />
                  </div>
                )}
                {chapter.photos.slice(1, 3).map((photo) => (
                  <div key={photo.src} className="sm:col-span-6">
                    <LightboxPhotoCard photo={photo} aspectClass="aspect-[4/3]" />
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </motion.div>
    </article>
  );
}
