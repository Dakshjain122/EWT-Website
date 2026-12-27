import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CORE_MANAGERS,
  CORE_MEMBERS,
  FACULTY_PROFILES,
  WORKING_COMMITTEE_EDITORS,
  WORKING_COMMITTEE_TRACKS,
  type CoreManagerProfile,
} from '@/data/teamMedia';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SourceChip } from '@/components/SourceChip';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const MANAGER_CARD_TONES: Record<CoreManagerProfile['tone'], { card: string; slot: string; muted: string; chip: 'paper' | 'dark' | 'orange' }> = {
  orange: {
    card: 'bg-[#FF4D1F] text-[#141414]',
    slot: 'bg-[#141414]/12',
    muted: 'text-[#141414]/85',
    chip: 'orange',
  },
  black: {
    card: 'bg-[#141414] text-[#ECE6D8]',
    slot: 'bg-[#262624]',
    muted: 'text-[#A7A194]',
    chip: 'dark',
  },
  cream: {
    card: 'bg-[#ECE6D8] text-[#141414]',
    slot: 'bg-[#141414]/8',
    muted: 'text-[#5C5A55]',
    chip: 'paper',
  },
};

const MEMBER_SLOT_BG: Record<string, string> = {
  charcoal: 'bg-[#242422]',
  slate: 'bg-[#2E3438]',
  cream: 'bg-[#ECE6D8]',
  orange: 'bg-[#FF4D1F]',
};

export default function TeamPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const weekWrapRef = useRef<HTMLElement>(null);
  const weekTrackRef = useRef<HTMLDivElement>(null);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  usePageMeta(
    'Core team 2026-27',
    'Six managers, ten core members, five faculty mentors, the Epiphany editorial team, and the TCET-EWT working committee.',
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Opening statement rise + panoramic huddle shutter reveal (Kilnfield scene:opening)
      gsap.from('.kf-open-rise', {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.fromTo(
        '.kf-huddle-frame',
        { clipPath: 'inset(18% 0% 0% 0% round 18px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 18px)',
          duration: 0.65,
          delay: 0.04,
          ease: 'power3.inOut',
          clearProps: 'clipPath',
        },
      );

      gsap.to('.kf-huddle-img', {
        scale: 1.07,
        y: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: '#team-opening',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });

      // Desktop scroll scenes
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        // 2. Core Leaders dealing deck (Kilnfield scene:squads)
        const leaderCards = gsap.utils.toArray<HTMLElement>('.kf-leader-card');
        const deckX = [160, 0, -160, 160, 0, -160];
        const deckRot = [-7, 4, 6, -5, -3, 7];
        leaderCards.forEach((card, i) => {
          gsap.fromTo(
            card,
            {
              x: deckX[i % deckX.length],
              y: 36 + (i % 3) * 14,
              rotate: deckRot[i % deckRot.length],
              scale: 0.92,
            },
            {
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#leaders',
                start: 'top 86%',
                end: 'center 52%',
                scrub: 0.7,
              },
            },
          );
        });

        // 3. Pinned horizontal rail for 10 Core Members with hollow outline drift (Kilnfield scene:week)
        const wrap = weekWrapRef.current;
        const track = weekTrackRef.current;
        if (wrap && track) {
          const bigLabels = gsap.utils.toArray<HTMLElement>('.kf-member-outline', track);
          const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 88);

          const driftLabels = () => {
            const half = window.innerWidth / 2;
            bigLabels.forEach((label) => {
              const card = label.closest('.kf-member-card') as HTMLElement | null;
              if (!card) return;
              const r = card.getBoundingClientRect();
              const center = r.left + r.width / 2;
              const norm = Math.max(-1.4, Math.min(1.4, (center - half) / half));
              gsap.set(label, { x: norm * -34 });
            });
          };

          gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: wrap,
              start: 'top top',
              end: () => `+=${Math.max(1100, getDistance())}`,
              scrub: 0.75,
              pin: true,
              invalidateOnRefresh: true,
              onUpdate: driftLabels,
              onRefresh: driftLabels,
            },
          });
          driftLabels();
        }

        // 4. Faculty split inward names + center clip-path portrait unclip (Kilnfield scene:coaches)
        gsap.utils.toArray<HTMLElement>('.kf-coach-row').forEach((row) => {
          const first = row.querySelector('.kf-coach-first');
          const last = row.querySelector('.kf-coach-last');
          const photo = row.querySelector('.kf-coach-photo');

          if (first) {
            gsap.fromTo(
              first,
              { x: 96 },
              {
                x: 0,
                ease: 'none',
                scrollTrigger: { trigger: row, start: 'top 90%', end: 'center 55%', scrub: 0.7 },
              },
            );
          }
          if (last) {
            gsap.fromTo(
              last,
              { x: -96 },
              {
                x: 0,
                ease: 'none',
                scrollTrigger: { trigger: row, start: 'top 90%', end: 'center 55%', scrub: 0.7 },
              },
            );
          }
          if (photo) {
            gsap.fromTo(
              photo,
              { clipPath: 'inset(0% 48% 0% 48% round 18px)' },
              {
                clipPath: 'inset(0% 0% 0% 0% round 18px)',
                ease: 'none',
                scrollTrigger: { trigger: row, start: 'top 86%', end: 'center 52%', scrub: 0.7 },
              },
            );
          }
        });
      });

      // Gentle entrance on Working Committee cards
      gsap.from('.kf-wc-item', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#working-committee', start: 'top 84%', once: true },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="kf-surface overflow-x-clip bg-[#141414] text-[#ECE6D8]">
      {/* 1. KILNFIELD OPENING + PANORAMIC FULL-TEAM HUDDLE (Uploaded Screenshot 4) */}
      <section
        id="team-opening"
        className="w-full bg-[#141414] pb-12 pt-8 text-[#ECE6D8] lg:pb-16 lg:pt-10"
      >
        <div className="spread">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="kf-open-rise lg:col-span-3">
              <p className="font-mono-label text-[13px] text-[#A7A194]">
                TCET-EWT · Vol. 2026-27
              </p>
              <p className="mt-2 font-mono-label text-[13px] text-[#FF4D1F]">
                6 leaders · 10 core · 5 mentors
              </p>
            </div>

            <div className="lg:col-span-9">
              <h1 className="kf-open-rise max-w-[26ch] font-display text-[clamp(2rem,3.9vw,3.3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#ECE6D8]">
                Sixteen named students, five faculty guides, and the working committee showing up every Saturday.
              </h1>
              <div className="kf-open-rise mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#leaders"
                  className="kf-pill bg-[#FF4D1F] text-[#141414] hover:bg-[#E63E12]"
                >
                  Meet the 6 leaders
                </a>
                <a
                  href="#working-committee"
                  className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-[#ECE6D8] underline decoration-[#A7A194]/60 underline-offset-[6px] hover:text-[#FF4D1F] hover:decoration-[#FF4D1F]"
                >
                  See working committee →
                </a>
              </div>
            </div>
          </div>

          <figure className="mt-8 lg:mt-10">
            <div className="kf-huddle-frame h-[clamp(250px,46svh,440px)] w-full overflow-hidden rounded-[18px] bg-[#242422]">
              <img
                src="/images/p34_x2850.webp"
                alt="Full TCET-EWT 2026-27 volunteer cohort and faculty guides seated and standing together during orientation"
                width={1200}
                height={520}
                className="kf-huddle-img h-full w-full object-cover object-[50%_28%] will-change-transform"
              />
            </div>
            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono-label text-[13px] text-[#A7A194]">
              <span>Full orientation cohort · 24 Jul 2026 · TCET Auditorium</span>
              <SourceChip
                tone="dark"
                source="Epiphany 8.1 p.34"
                label="[p.34]"
                epiphanyPage={34}
                note="Group photograph of the 2026-27 cohort with Dr. Ela Agarkar, Dr. Nidhi Tiwari, and Mr. Mahesh Biradar."
              />
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. SIX LEADERS IN THE CORE — ALTERNATING ORANGE / BLACK / CREAM CARDS (Uploaded Screenshot 1) */}
      <section
        id="leaders"
        aria-labelledby="leaders-heading"
        className="w-full bg-[#F6F3EC] py-20 text-[#141414] lg:py-28"
      >
        <div className="spread">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                id="leaders-heading"
                className="font-kf text-[clamp(2.6rem,6vw,5rem)] leading-[0.9] text-[#141414]"
              >
                Core leaders
              </h2>
            </div>
            <p className="max-w-[38ch] text-[16px] leading-relaxed text-[#5C5A55] lg:col-span-5 lg:justify-self-end">
              Six managers running strategy, campus events, technical systems, socials, and Epiphany Vol. 8.1. Select any card to read their verbatim POV from pages 42 to 44.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_MANAGERS.map((person) => {
              const style = MANAGER_CARD_TONES[person.tone];
              const isOpen = expandedSlug === person.slug;
              return (
                <article
                  key={person.slug}
                  className={cn(
                    'kf-leader-card flex flex-col gap-3 rounded-[18px] p-5 pb-6 will-change-transform',
                    style.card,
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={cn('text-[14px] font-medium', style.muted)}>
                      {person.role} · {person.number}
                    </span>
                    <SourceChip
                      tone={style.chip}
                      source={person.source}
                      label="[IG]"
                      epiphanyPage={person.epiphanyPage}
                    />
                  </div>

                  <h3 className="font-kf text-[clamp(1.6rem,2.3vw,2.05rem)] leading-[0.96] sm:min-h-[2.02em]">
                    {person.name}
                  </h3>

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedSlug(isOpen ? null : person.slug)}
                    className={cn(
                      'group relative mt-1 aspect-[4/5] w-full overflow-hidden rounded-[12px] text-left focus-visible:outline-2 focus-visible:outline-offset-2',
                      style.slot,
                    )}
                  >
                    {isOpen ? (
                      <div className="flex h-full flex-col justify-between p-5">
                        <span className="font-mono-label text-[13px] opacity-80">
                          Manager&apos;s POV · {person.povSource}
                        </span>
                        <blockquote className="font-display text-[19px] leading-[1.35]">
                          &ldquo;{person.povQuote}&rdquo;
                        </blockquote>
                        <span className="font-mono-label text-[13px] underline underline-offset-[4px]">
                          Show portrait
                        </span>
                      </div>
                    ) : (
                      <>
                        <img
                          src={person.image}
                          alt={`${person.name}, ${person.role}`}
                          width={512}
                          height={640}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="sr-only">Read {person.name}&apos;s quote from Epiphany</span>
                      </>
                    )}
                  </button>

                  <p className={cn('pt-1 font-mono-label text-[13px]', style.muted)}>
                    {person.scheduleMeta}
                  </p>
                  <p className="text-[15px] leading-snug">
                    {person.summary}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                    {person.tags.map((tag) => (
                      <span key={tag} className="kf-tag opacity-85">
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. TEN CORE MEMBERS — PINNED HORIZONTAL RAIL WITH HOLLOW OUTLINE CODES (Uploaded Screenshot 2) */}
      <section
        id="core-members"
        ref={weekWrapRef}
        aria-labelledby="members-heading"
        className="w-full overflow-hidden bg-[#141414] py-16 text-[#ECE6D8] lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pb-12 lg:pt-[96px]"
      >
        <div className="spread">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                id="members-heading"
                className="font-kf text-[clamp(2.5rem,5.6vw,4.6rem)] leading-[0.9] text-[#ECE6D8]"
              >
                Ten core
                <br />
                members
              </h2>
            </div>
            <p className="max-w-[38ch] text-[16px] leading-relaxed text-[#A7A194] lg:col-span-5 lg:justify-self-end">
              Deputy heads and portfolio leads running documentation, creative, sponsorship, tech, culture, and logistics. Keep scrolling to glide across the roster.
            </p>
          </div>
        </div>

        <div className="mt-8 overflow-x-auto px-5 pb-4 lg:mt-8 lg:overflow-visible lg:px-11">
          <div
            ref={weekTrackRef}
            className="flex snap-x snap-mandatory gap-6 lg:w-max lg:snap-none lg:gap-7 lg:pr-24 will-change-transform"
          >
            {CORE_MEMBERS.map((member, idx) => {
              const isEven = idx % 2 === 1;
              return (
                <article
                  key={member.slug}
                  className="kf-member-card relative grid w-[256px] shrink-0 snap-center content-start gap-2 pt-10 sm:w-[272px] lg:pt-12"
                >
                  <span
                    aria-hidden="true"
                    className="kf-member-outline kf-outline pointer-events-none absolute -left-1 top-0 z-0 select-none text-[66px] leading-[0.8] lg:text-[84px] will-change-transform"
                  >
                    {member.bgCode}
                  </span>

                  <div
                    className={cn(
                      'relative z-10 w-full overflow-hidden rounded-[18px]',
                      isEven ? 'aspect-square' : 'aspect-[4/5]',
                      MEMBER_SLOT_BG[member.photoTone] ?? 'bg-[#242422]',
                    )}
                  >
                    <img
                      src={member.image}
                      alt={`${member.name}, ${member.role}`}
                      width={512}
                      height={640}
                      loading="lazy"
                      className={cn(
                        'h-full w-full object-cover',
                        isEven ? 'object-[50%_22%]' : 'object-top',
                      )}
                    />
                  </div>

                  <div className="relative z-10 mt-1 flex items-center justify-between gap-2">
                    <span className="font-mono-label text-[13px] font-medium text-[#FF4D1F]">
                      {member.number} · {member.deskLabel}
                    </span>
                    <SourceChip tone="dark" source={member.source} label="[IG]" />
                  </div>
                  <h3 className="relative z-10 font-kf text-[22px] leading-[0.98] text-[#ECE6D8]">
                    {member.name}
                  </h3>
                  <p className="relative z-10 text-[14px] font-medium text-[#ECE6D8]/85">
                    {member.role}
                  </p>
                  <p className="relative z-10 max-w-[30ch] text-[14px] leading-snug text-[#A7A194]">
                    {member.summary}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. TEACHERS & FACULTY — SPLIT NAMES + CENTER PORTRAIT UNCLIP (Uploaded Screenshot 3) */}
      <section
        id="faculty"
        aria-labelledby="faculty-heading"
        className="w-full border-t border-[#A7A194]/25 bg-[#141414] py-20 text-[#ECE6D8] lg:py-28"
      >
        <div className="spread">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                id="faculty-heading"
                className="font-kf text-[clamp(2.5rem,5.6vw,4.6rem)] leading-[0.9] text-[#ECE6D8]"
              >
                Faculty &amp;
                <br />
                mentors
              </h2>
            </div>
            <p className="max-w-[38ch] text-[16px] leading-relaxed text-[#A7A194] lg:col-span-5 lg:justify-self-end">
              The teachers, programme officers, and institutional leaders guiding TCET-EWT across Epiphany Vol. 8.1 pages 5 to 7, 34, and 48.
            </p>
          </div>

          <div className="mt-16 border-t border-[#A7A194]/30">
            {FACULTY_PROFILES.map((teacher) => (
              <article
                key={teacher.slug}
                className="kf-coach-row grid items-center gap-x-6 gap-y-5 border-b border-[#A7A194]/30 py-10 lg:grid-cols-[1fr_auto_1fr] lg:py-14"
              >
                <div className="hidden lg:flex lg:justify-end">
                  <span className="kf-coach-first font-kf text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.9] text-[#ECE6D8] will-change-transform">
                    {teacher.firstName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 lg:block">
                  <div className="lg:hidden">
                    <h3 className="font-kf text-[clamp(1.75rem,7vw,2.6rem)] leading-[0.94] text-[#ECE6D8]">
                      {teacher.firstName}
                      <br />
                      {teacher.lastName}
                    </h3>
                  </div>

                  <div className="kf-coach-photo aspect-[4/5] w-[104px] shrink-0 overflow-hidden rounded-[14px] bg-[#242422] lg:w-[200px] lg:rounded-[18px]">
                    {teacher.image ? (
                      <img
                        src={teacher.image}
                        alt={`${teacher.fullName}, ${teacher.role}`}
                        width={200}
                        height={250}
                        loading="lazy"
                        className="h-full w-full object-cover object-[50%_18%]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#232321] text-[#ECE6D8]">
                        <span className="font-kf text-[34px] text-[#FF4D1F] lg:text-[52px]">
                          {teacher.monogram}
                        </span>
                        <span className="mt-2 font-mono-label text-[13px] text-[#A7A194]">
                          p.{teacher.epiphanyPage}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="hidden lg:flex lg:justify-start">
                  <span className="kf-coach-last font-kf text-[clamp(2.5rem,4.4vw,4.25rem)] leading-[0.9] text-[#ECE6D8] will-change-transform">
                    {teacher.lastName}
                  </span>
                </div>

                <p className="text-[14px] leading-relaxed text-[#A7A194] lg:col-span-2 lg:max-w-[44ch]">
                  <span className="font-medium text-[#ECE6D8]">{teacher.fullName}</span> · {teacher.role}{' '}
                  <SourceChip
                    tone="dark"
                    source={teacher.source}
                    label={`[p.${teacher.epiphanyPage}]`}
                    epiphanyPage={teacher.epiphanyPage}
                  />
                </p>

                <blockquote className="text-[15px] leading-relaxed text-[#ECE6D8] lg:justify-self-end lg:max-w-[38ch] lg:text-right">
                  &ldquo;{teacher.quote}&rdquo;
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WORKING COMMITTEE — ELECTRIC ORANGE BAND */}
      <section
        id="working-committee"
        aria-labelledby="wc-heading"
        className="w-full bg-[#FF4D1F] py-20 text-[#141414] lg:py-28"
      >
        <div className="spread">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-label text-[13px] font-medium text-[#141414]/80">
                Behind every drive &amp; issue
              </p>
              <h2
                id="wc-heading"
                className="mt-3 font-kf text-[clamp(2.5rem,5.6vw,4.6rem)] leading-[0.9] text-[#141414]"
              >
                Working
                <br />
                committee
              </h2>
            </div>
            <p className="max-w-[40ch] text-[16px] leading-relaxed text-[#141414]/90 lg:col-span-5 lg:justify-self-end">
              Student editors, weekend volunteers, Pen &amp; Pixel contributors, and stage performers who turn plans into Saturdays.
            </p>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Editorial team portraits from Epiphany p.46 */}
            <div className="lg:col-span-7">
              <p className="font-mono-label text-[13px] font-medium text-[#141414]/80">
                Editorial team · Printed in Epiphany Vol. 8.1 p.46
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {WORKING_COMMITTEE_EDITORS.map((editor) => (
                  <figure
                    key={editor.name}
                    className="kf-wc-item flex flex-col overflow-hidden rounded-[18px] bg-[#141414] p-3 text-[#ECE6D8]"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-[#242422]">
                      <img
                        src={editor.image}
                        alt={editor.alt}
                        width={320}
                        height={400}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <figcaption className="mt-3 px-1 pb-1">
                      <p className="font-kf text-[17px] leading-tight text-[#ECE6D8]">
                        {editor.name}
                      </p>
                      <p className="mt-1 text-[13px] text-[#A7A194]">{editor.role}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            {/* 4 Working Committee volunteer crews */}
            <div className="lg:col-span-5">
              <p className="font-mono-label text-[13px] font-medium text-[#141414]/80">
                Four open volunteer crews
              </p>
              <ol className="mt-5 divide-y divide-[#141414]/25 border-y border-[#141414]/25">
                {WORKING_COMMITTEE_TRACKS.map((track) => (
                  <li key={track.code} className="kf-wc-item flex items-start gap-4 py-4">
                    <span className="mt-0.5 font-mono-label text-[13px] font-semibold text-[#141414]">
                      {track.code}
                    </span>
                    <div>
                      <h3 className="font-kf text-[19px] leading-tight text-[#141414]">
                        {track.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-snug text-[#141414]/85">
                        {track.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-7">
                <Link
                  to="/join"
                  className="kf-pill bg-[#141414] text-[#ECE6D8] hover:bg-[#2A2A28]"
                >
                  Join the working committee →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
