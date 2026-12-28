import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { TEAM_DOMAINS, type DomainPerson, type DomainProfile } from '@/data/teamMedia';
import { SourceChip } from '@/components/SourceChip';
import { cn } from '@/lib/utils';

const CARD_TONES: Record<
  DomainProfile['tone'],
  {
    surface: string;
    border: string;
    muted: string;
    subtleBg: string;
    outlineStroke: string;
    pillActive: string;
    badgeBg: string;
    igClass: string;
    dossierBorder: string;
    accentText: string;
    tagClass: string;
  }
> = {
  orange: {
    surface: 'bg-[#FF4D1F] text-[#141414]',
    border: 'border-[#141414]/15',
    muted: 'text-[#141414]/80',
    subtleBg: 'bg-[#141414]/10',
    outlineStroke: 'rgba(20, 20, 20, 0.34)',
    pillActive: 'bg-[#141414] text-[#ECE6D8]',
    badgeBg: 'bg-[#141414] text-[#ECE6D8]',
    igClass:
      'border-[#141414]/35 bg-[#141414]/10 text-[#141414] hover:bg-[#141414] hover:text-[#ECE6D8]',
    dossierBorder: 'border-[#FF4D1F]',
    accentText: 'text-[#FF4D1F]',
    tagClass: 'border-[#141414]/30 text-[#141414]',
  },
  black: {
    surface: 'bg-[#1D1D1B] text-[#ECE6D8]',
    border: 'border-[#ECE6D8]/16',
    muted: 'text-[#A7A194]',
    subtleBg: 'bg-[#ECE6D8]/8',
    outlineStroke: 'rgba(236, 230, 216, 0.28)',
    pillActive: 'bg-[#FF4D1F] text-[#141414]',
    badgeBg: 'bg-[#FF4D1F] text-[#141414]',
    igClass:
      'border-[#ECE6D8]/28 bg-[#ECE6D8]/10 text-[#ECE6D8] hover:bg-[#FF4D1F] hover:border-[#FF4D1F] hover:text-[#141414]',
    dossierBorder: 'border-[#ECE6D8]/28',
    accentText: 'text-[#FF4D1F]',
    tagClass: 'border-[#ECE6D8]/25 text-[#ECE6D8]/85',
  },
  cream: {
    surface: 'bg-[#ECE6D8] text-[#141414]',
    border: 'border-[#141414]/15',
    muted: 'text-[#5C5A55]',
    subtleBg: 'bg-[#141414]/8',
    outlineStroke: 'rgba(20, 20, 20, 0.26)',
    pillActive: 'bg-[#141414] text-[#ECE6D8]',
    badgeBg: 'bg-[#141414] text-[#ECE6D8]',
    igClass:
      'border-[#141414]/25 bg-white/65 text-[#141414] hover:bg-[#141414] hover:text-[#ECE6D8]',
    dossierBorder: 'border-[#ECE6D8]',
    accentText: 'text-[#FF4D1F]',
    tagClass: 'border-[#141414]/25 text-[#141414]/85',
  },
};

function getMemberSummaryLabel(domain: DomainProfile): string {
  if (domain.deputyHead) return 'Head · Deputy · Team';
  if (domain.additionalMembers && domain.additionalMembers.length > 0) {
    return `Head · ${domain.additionalMembers.length} Editors · Team`;
  }
  return 'Head · Public Desk · Team';
}

function LeaderMiniCard({
  label,
  person,
  horizontal = false,
}: {
  label: string;
  person: DomainPerson;
  horizontal?: boolean;
}) {
  return (
    <article
      className={cn(
        'flex overflow-hidden rounded-[14px] bg-[#141414] p-3 text-[#ECE6D8] ring-1 ring-[#ECE6D8]/12',
        horizontal ? 'flex-col sm:col-span-2 sm:flex-row sm:items-center sm:gap-5 sm:p-4' : 'flex-col',
      )}
    >
      <div
        className={cn(
          'relative aspect-[4/5] shrink-0 overflow-hidden rounded-[10px] bg-[#242422]',
          horizontal ? 'w-full sm:w-[136px]' : 'w-full',
        )}
      >
        <img
          src={person.image}
          alt={`${person.name}, ${person.role}`}
          width={320}
          height={400}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      </div>

      <div className={cn('flex flex-1 flex-col px-0.5 pb-0.5', horizontal ? 'mt-3 sm:mt-0' : 'mt-3')}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-label text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#FF4D1F]">
            {label}
          </span>
          {person.instagramUrl && (
            <a
              href={person.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${person.name}'s core reveal post on Instagram`}
              className="inline-flex min-h-[28px] items-center gap-0.5 rounded-full border border-[#ECE6D8]/25 bg-[#ECE6D8]/10 px-2 font-mono-label text-[11.5px] text-[#ECE6D8] transition-colors hover:border-[#FF4D1F] hover:bg-[#FF4D1F] hover:text-[#141414]"
            >
              <span>IG</span>
              <ArrowUpRight aria-hidden="true" className="h-3 w-3" strokeWidth={2} />
            </a>
          )}
        </div>
        <h4 className="mt-1.5 font-kf text-[18px] leading-[1.02] text-[#ECE6D8]">
          {person.name}
        </h4>
        <p className="mt-1 text-[13px] font-medium text-[#ECE6D8]/80">{person.role}</p>
        <p className="mt-1.5 text-[13px] leading-snug text-[#A7A194]">{person.summary}</p>
      </div>
    </article>
  );
}

export function DomainDeck({
  onDossierChange,
}: {
  onDossierChange?: (domainId: string | null) => void;
} = {}) {
  const prefersReduced = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dossierRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const activeIndexRef = useRef(0);

  // Desktop click-and-drag state (with movement threshold so drags never trigger click-to-open)
  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const activeDomain = TEAM_DOMAINS[activeIndex] ?? TEAM_DOMAINS[0];
  const isExpanded = expandedId === activeDomain.id;
  const activeTone = CARD_TONES[activeDomain.tone];

  // Real-time 3D coverflow transforms + front-card index detection
  const updateCoverflow = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    const railRect = rail.getBoundingClientRect();
    const railCenter = railRect.left + railRect.width / 2;
    const span = Math.max(260, Math.min(480, railRect.width * 0.42));

    let closestIdx = 0;
    let closestDist = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const cardCenter = r.left + r.width / 2;
      const dist = cardCenter - railCenter;
      const absDist = Math.abs(dist);

      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = idx;
      }

      if (prefersReduced) {
        card.style.transform = '';
        card.style.opacity = '';
        card.style.zIndex = String(100 - Math.round(absDist / 10));
        return;
      }

      const norm = Math.max(-2.1, Math.min(2.1, dist / span));
      const abs = Math.abs(norm);

      const scale = Math.max(0.76, 1 - abs * 0.13);
      const rotateY = -norm * 19;
      const rotateZ = norm * 1.4;
      const translateY = Math.min(28, abs * abs * 10);
      const translateZ = -Math.min(140, abs * abs * 62) + (abs < 0.25 ? 28 : 0);
      const opacity = Math.max(0.42, 1 - abs * 0.28);

      card.style.transform = `perspective(1200px) translate3d(0, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(Math.round(100 - abs * 25));

      const outline = card.querySelector<HTMLElement>('.kf-domain-outline');
      if (outline) {
        outline.style.transform = `translate3d(${(norm * -18).toFixed(1)}px, 0, 0)`;
      }
    });

    if (closestIdx !== activeIndexRef.current) {
      activeIndexRef.current = closestIdx;
      setActiveIndex(closestIdx);
      // Close any open dossier whenever the user scrolls to a new front domain
      setExpandedId(null);
    }
  }, [prefersReduced]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let raf = 0;
    const schedule = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          updateCoverflow();
        });
      }
    };

    updateCoverflow();
    rail.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      rail.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [updateCoverflow]);

  // Keep active domain pill gently visible inside the pill row on mobile
  useEffect(() => {
    const pill = pillRefs.current[activeIndex];
    const parent = pill?.parentElement;
    if (!pill || !parent) return;
    if (parent.scrollWidth <= parent.clientWidth) return;

    const pillLeft = pill.offsetLeft;
    const pillRight = pillLeft + pill.offsetWidth;
    const viewLeft = parent.scrollLeft;
    const viewRight = viewLeft + parent.clientWidth;

    if (pillLeft < viewLeft + 16 || pillRight > viewRight - 16) {
      parent.scrollTo({
        left: pillLeft - parent.clientWidth / 2 + pill.offsetWidth / 2,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  }, [activeIndex, prefersReduced]);

  // Escape key closes expanded dossier
  useEffect(() => {
    if (!expandedId) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expandedId]);

  // Notify parent (e.g., to refresh ScrollTrigger measurements below the deck)
  useEffect(() => {
    onDossierChange?.(expandedId);
  }, [expandedId, onDossierChange]);

  const scrollToDomain = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TEAM_DOMAINS.length - 1, index));
      const rail = railRef.current;
      const card = cardRefs.current[clamped];
      if (!rail || !card) return;

      const targetLeft = card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;
      if (clamped !== activeIndex) {
        setExpandedId(null);
      }
      rail.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    },
    [activeIndex, prefersReduced],
  );

  const handleCardClick = (index: number, domain: DomainProfile) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }

    // Clicking a side card brings it to the front first without prematurely opening details
    if (index !== activeIndex) {
      scrollToDomain(index);
      return;
    }

    // Clicking the front card toggles its dossier (Head, Deputy Head, Team Photo, Description)
    setExpandedId((prev) => {
      const next = prev === domain.id ? null : domain.id;
      if (next) {
        requestAnimationFrame(() => {
          window.setTimeout(() => {
            dossierRef.current?.scrollIntoView({
              behavior: prefersReduced ? 'auto' : 'smooth',
              block: 'nearest',
            });
          }, 120);
        });
      }
      return next;
    });
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || e.pointerType !== 'mouse') return;
    const rail = railRef.current;
    if (!rail) return;
    const deltaX = e.clientX - dragState.current.startX;
    if (Math.abs(deltaX) > 6) {
      dragState.current.moved = true;
      rail.style.scrollSnapType = 'none';
      rail.scrollLeft = dragState.current.startScrollLeft - deltaX;
    }
  };

  const endPointerDrag = () => {
    if (!dragState.current.active) return;
    const rail = railRef.current;
    dragState.current.active = false;
    if (rail) {
      rail.style.scrollSnapType = '';
      if (dragState.current.moved) {
        // Snap gently to the nearest centered card after releasing mouse drag
        scrollToDomain(activeIndex);
      }
    }
    window.setTimeout(() => {
      dragState.current.moved = false;
    }, 30);
  };

  const handleDeckKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToDomain(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToDomain(activeIndex - 1);
    }
  };

  return (
    <section
      id="core-members"
      aria-labelledby="members-heading"
      className="scroll-mt-24 w-full overflow-x-clip bg-[#141414] py-20 text-[#ECE6D8] lg:py-28"
    >
      {/* Header */}
      <div className="spread">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono-label text-[13px] font-medium text-[#FF4D1F]">
              08 Domains · Scroll &amp; tap front card
            </p>
            <h2
              id="members-heading"
              className="mt-3 font-kf text-[clamp(2.5rem,5.6vw,4.6rem)] leading-[0.9] text-[#ECE6D8]"
            >
              Chapter
              <br />
              domains
            </h2>
          </div>
          <p className="max-w-[42ch] text-[16px] leading-relaxed text-[#A7A194] lg:col-span-5 lg:justify-self-end">
            Scroll or swipe through Sponsorship, Creative, Cultural, Documentation, Technical, Events, Editorial, and Social Media. Click the front domain card to reveal its head, deputy head, team photo, and description.
          </p>
        </div>

        {/* Scrollable domain filter/jump pills */}
        <div
          role="tablist"
          aria-label="Jump to domain"
          className="no-scrollbar mt-10 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {TEAM_DOMAINS.map((domain, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={domain.id}
                ref={(el) => {
                  pillRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => scrollToDomain(idx)}
                className={cn(
                  'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 font-mono-label text-[12.5px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D1F]',
                  isActive
                    ? 'border-[#FF4D1F] bg-[#FF4D1F] text-[#141414]'
                    : 'border-[#ECE6D8]/22 bg-[#1D1D1B] text-[#ECE6D8]/85 hover:border-[#ECE6D8]/55 hover:text-[#ECE6D8]',
                )}
              >
                <span className={cn('text-[11px]', isActive ? 'text-[#141414]/75' : 'text-[#A7A194]')}>
                  {domain.number}
                </span>
                <span>{domain.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Scrollable 3D Domain Coverflow Deck */}
      <div
        className="relative mt-8 lg:mt-10"
        onKeyDown={handleDeckKeyDown}
        role="region"
        aria-roledescription="carousel"
        aria-label="TCET-EWT domains"
      >
        {/* Subtle edge fade masks on desktop so side cards feel framed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-20 bg-gradient-to-r from-[#141414] to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-20 bg-gradient-to-l from-[#141414] to-transparent lg:block"
        />

        <div
          ref={railRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endPointerDrag}
          onPointerLeave={endPointerDrag}
          onPointerCancel={endPointerDrag}
          className="kf-stage-3d no-scrollbar flex cursor-grab snap-x snap-mandatory items-center gap-4 overflow-x-auto px-[max(1.25rem,calc(50%-min(144px,39vw)))] py-8 active:cursor-grabbing sm:gap-6 sm:px-[calc(50%-160px)] lg:gap-8 lg:px-[calc(50%-178px)] lg:py-10"
          style={{ overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch' }}
        >
          {TEAM_DOMAINS.map((domain, idx) => {
            const tone = CARD_TONES[domain.tone];
            const isFront = idx === activeIndex;
            const isOpenCard = isFront && expandedId === domain.id;

            return (
              <button
                key={domain.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                aria-expanded={isOpenCard}
                aria-controls={isOpenCard ? `domain-dossier-${domain.id}` : undefined}
                aria-label={
                  isFront
                    ? `${domain.name} domain. ${
                        isOpenCard
                          ? 'Click to hide head, deputy head, team photo, and description.'
                          : 'Click to view head, deputy head, team photo, and description.'
                      }`
                    : `Bring ${domain.name} domain card to the front`
                }
                onClick={() => handleCardClick(idx, domain)}
                className={cn(
                  'group relative flex aspect-[4/5] w-[min(288px,78vw)] shrink-0 snap-center flex-col justify-between overflow-hidden rounded-[22px] border p-5 text-left transition-shadow duration-300 will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D1F] sm:w-[320px] sm:p-6 lg:w-[356px] lg:p-7',
                  tone.surface,
                  tone.border,
                  isFront
                    ? 'shadow-[0_32px_68px_rgba(0,0,0,0.62)] ring-2 ring-[#FF4D1F]/80'
                    : 'shadow-[0_18px_40px_rgba(0,0,0,0.42)]',
                )}
              >
                {/* Top Meta Row */}
                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span className={cn('font-mono-label text-[13px] font-medium', tone.muted)}>
                    {domain.number} / {String(TEAM_DOMAINS.length).padStart(2, '0')}
                  </span>

                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-1 font-mono-label text-[11px] font-semibold uppercase tracking-[0.04em] transition-opacity duration-200',
                      isFront ? tone.badgeBg : cn(tone.subtleBg, tone.muted),
                    )}
                  >
                    {isOpenCard ? 'Open' : isFront ? 'Front' : 'Bring front'}
                  </span>
                </div>

                {/* Centerpiece Hollow Outline Domain Word + Solid Display Name */}
                <div className="relative z-10 my-auto flex flex-col gap-3 py-4">
                  <div className="overflow-hidden">
                    <span
                      aria-hidden="true"
                      style={{ WebkitTextStroke: `1.5px ${tone.outlineStroke}` }}
                      className="kf-domain-outline kf-outline-card block select-none text-[clamp(2rem,4.2vw,2.9rem)] leading-[1.02] will-change-transform"
                    >
                      {domain.bgCode}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-kf text-[clamp(1.65rem,3vw,2.35rem)] leading-[0.94]">
                      {domain.name}
                    </h3>
                    <p className={cn('mt-2.5 text-[14.5px] leading-snug', tone.muted)}>
                      {domain.tagline}
                    </p>
                  </div>
                </div>

                {/* Bottom Action Strip (strictly hides head/deputy/photo/description until clicked) */}
                <div className="relative z-10 flex w-full items-center justify-between gap-3 border-t border-current/15 pt-4">
                  <div className="min-w-0">
                    <p className={cn('truncate font-mono-label text-[11.5px]', tone.muted)}>
                      {getMemberSummaryLabel(domain)}
                    </p>
                    <p className="mt-0.5 text-[13.5px] font-semibold leading-tight">
                      {isOpenCard
                        ? 'Hide domain details'
                        : isFront
                          ? 'Tap to open details'
                          : 'Click to focus card'}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-current/25 transition-transform duration-300',
                      isOpenCard
                        ? 'rotate-45 bg-[#141414] text-[#ECE6D8] border-[#141414]'
                        : isFront
                          ? 'group-hover:scale-105 group-hover:rotate-90'
                          : 'opacity-70',
                    )}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Navigation Controls + Live Position */}
        <div className="spread mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToDomain(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous domain"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ECE6D8]/25 bg-[#1D1D1B] text-[#ECE6D8] transition-colors hover:border-[#FF4D1F] hover:bg-[#FF4D1F] hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#ECE6D8]/25 disabled:hover:bg-[#1D1D1B] disabled:hover:text-[#ECE6D8]"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => scrollToDomain(activeIndex + 1)}
              disabled={activeIndex === TEAM_DOMAINS.length - 1}
              aria-label="Next domain"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#ECE6D8]/25 bg-[#1D1D1B] text-[#ECE6D8] transition-colors hover:border-[#FF4D1F] hover:bg-[#FF4D1F] hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#ECE6D8]/25 disabled:hover:bg-[#1D1D1B] disabled:hover:text-[#ECE6D8]"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2} />
            </button>

            <p className="ml-1 font-mono-label text-[13px] text-[#A7A194]">
              <span className="font-medium text-[#ECE6D8]">
                {activeDomain.number}
              </span>{' '}
              / {String(TEAM_DOMAINS.length).padStart(2, '0')} · {activeDomain.name}
            </p>
          </div>

          <p className="font-mono-label text-[12.5px] text-[#A7A194]">
            {isExpanded
              ? 'Details open · Press Esc or click card to close'
              : 'Click the front card to reveal head, deputy, team photo & description'}
          </p>
        </div>
      </div>

      {/* Click-to-Reveal Domain Dossier (STRICTLY hidden until the front domain card is clicked) */}
      <div ref={dossierRef} className="spread">
        <AnimatePresence mode="wait">
          {isExpanded && (
            <motion.div
              key={activeDomain.id}
              id={`domain-dossier-${activeDomain.id}`}
              role="region"
              aria-label={`${activeDomain.name} domain details`}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'relative mt-8 overflow-hidden rounded-[22px] border-2 bg-[#1B1B19] p-5 text-[#ECE6D8] shadow-[0_28px_64px_rgba(0,0,0,0.52)] sm:p-7 lg:mt-10 lg:p-9',
                activeTone.dossierBorder,
              )}
            >
              {/* Dossier Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE6D8]/15 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center rounded-full bg-[#FF4D1F] px-3 py-1 font-mono-label text-[12px] font-semibold text-[#141414]">
                      Domain {activeDomain.number}
                    </span>
                    <SourceChip
                      tone="dark"
                      source={activeDomain.source}
                      label={`[p.${activeDomain.epiphanyPage}]`}
                      epiphanyPage={activeDomain.epiphanyPage}
                      note={`${activeDomain.name} domain activity recorded in ${activeDomain.source}.`}
                    />
                  </div>
                  <h3 className="mt-3 font-kf text-[clamp(1.85rem,3.6vw,3rem)] leading-[0.94] text-[#ECE6D8]">
                    {activeDomain.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedId(null)}
                  aria-label={`Close ${activeDomain.name} details`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#ECE6D8]/25 bg-[#141414] px-4 font-mono-label text-[12.5px] font-medium text-[#ECE6D8] transition-colors hover:border-[#FF4D1F] hover:bg-[#FF4D1F] hover:text-[#141414]"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>

              {/* Dossier Body: Team Photo + Description + Head & Deputy Head */}
              <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-start">
                {/* Left: Team Photo + Domain Description */}
                <div className="lg:col-span-6">
                  <figure>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-[#242422] ring-1 ring-[#ECE6D8]/12">
                      <img
                        src={activeDomain.teamPhoto}
                        alt={activeDomain.teamPhotoAlt}
                        width={960}
                        height={600}
                        className={cn(
                          'h-full w-full object-cover',
                          activeDomain.teamPhotoPosition,
                        )}
                      />
                    </div>
                    <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-label text-[12.5px] text-[#A7A194]">
                      <span>{activeDomain.teamPhotoCaption}</span>
                      <Link
                        to={`/epiphany?page=${activeDomain.epiphanyPage}`}
                        className="inline-flex items-center gap-1 text-[#FF4D1F] underline decoration-[#FF4D1F]/60 underline-offset-4 transition-colors hover:text-[#ECE6D8]"
                      >
                        <span>View p.{activeDomain.epiphanyPage}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </figcaption>
                  </figure>

                  <div className="mt-6">
                    <p className="font-mono-label text-[12px] font-medium uppercase tracking-[0.04em] text-[#FF4D1F]">
                      About this domain
                    </p>
                    <p className="mt-2 max-w-[56ch] text-[15.5px] leading-relaxed text-[#ECE6D8]/90">
                      {activeDomain.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeDomain.tags.map((tag) => (
                        <span
                          key={tag}
                          className="kf-tag border-[#ECE6D8]/25 text-[#ECE6D8]/85"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Domain Head & Deputy Head (or Editorial / Social Desk) */}
                <div className="lg:col-span-6">
                  <p className="mb-3 font-mono-label text-[12px] font-medium uppercase tracking-[0.04em] text-[#A7A194]">
                    {activeDomain.deputyHead
                      ? 'Domain head & deputy head'
                      : activeDomain.additionalMembers?.length
                        ? 'Magazine head & editorial team'
                        : 'Domain head & public desk'}
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <LeaderMiniCard
                      label={activeDomain.id === 'editorial' ? 'Magazine Head' : 'Domain Head'}
                      person={activeDomain.head}
                      horizontal={Boolean(activeDomain.additionalMembers && activeDomain.additionalMembers.length === 2)}
                    />

                    {activeDomain.deputyHead && (
                      <LeaderMiniCard label="Deputy Head" person={activeDomain.deputyHead} />
                    )}

                    {activeDomain.additionalMembers?.map((member) => (
                      <LeaderMiniCard
                        key={member.name}
                        label="Editorial Team"
                        person={member}
                      />
                    ))}

                    {activeDomain.deskLink && (
                      <article className="flex flex-col justify-between rounded-[14px] bg-[#141414] p-5 text-[#ECE6D8] ring-1 ring-[#ECE6D8]/12">
                        <div>
                          <span className="font-mono-label text-[11.5px] font-medium uppercase tracking-[0.04em] text-[#FF4D1F]">
                            Public Archive
                          </span>
                          <h4 className="mt-2 font-kf text-[22px] leading-[1.02] text-[#ECE6D8]">
                            {activeDomain.deskLink.label}
                          </h4>
                          <p className="mt-3 text-[14px] leading-relaxed text-[#A7A194]">
                            {activeDomain.deskLink.detail}
                          </p>
                        </div>

                        <a
                          href={activeDomain.deskLink.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-6 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[#FF4D1F] px-5 text-[14px] font-semibold text-[#141414] transition-colors hover:bg-[#E63E12]"
                        >
                          <span>Open Instagram</span>
                          <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                        </a>
                      </article>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
