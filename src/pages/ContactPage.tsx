import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SourceChip } from '@/components/SourceChip';

gsap.registerPlugin(ScrollTrigger);

const AUDIENCES = [
  {
    code: '01',
    key: 'volunteer',
    title: 'Student volunteer',
    subject: 'Volunteer inquiry - TCET-EWT',
    detail: 'Questions about Saturday schedules, orientation, or picking a programme track.',
    routeTo: 'Programme Officers and Event Head',
    tone: 'bg-espresso text-cream',
  },
  {
    code: '02',
    key: 'partner',
    title: 'School, NGO, or faculty partner',
    subject: 'Partnership inquiry - TCET-EWT',
    detail: 'Propose a school visit, cleanliness drive, workshop, or stall.',
    routeTo: 'Dr. Nidhi Tiwari and Mr. Mahesh Biradar',
    tone: 'bg-sky-chip text-espresso',
  },
  {
    code: '03',
    key: 'reader',
    title: 'Epiphany reader or contributor',
    subject: 'Epiphany inquiry - TCET-EWT',
    detail: 'Ask about articles, photography credits, or contributing to the next edition of Epiphany.',
    routeTo: 'Magazine Head, Bhumi Sodagara',
    tone: 'bg-sage-chip text-espresso',
  },
  {
    code: '04',
    key: 'press',
    title: 'Press, judges, or verification',
    subject: 'Verification / Epiphany inquiry - TCET-EWT',
    detail: 'Ask for sources, dates, or photo consent status on published items.',
    routeTo: 'President and Magazine Head',
    tone: 'bg-mustard text-espresso',
  },
] as const;

export default function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const snapshot = useSnapshot();

  usePageMeta(
    'Contact',
    'Four direct desks routed to tcetewt@gmail.com, plus the Kandivali East campus address.',
  );

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-arch-panel',
        { scale: 0.985, y: 12 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.contact-arch-panel',
            start: 'top 140px',
            end: 'center center',
            scrub: 0.6,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>('.contact-shape').forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -18 : -10,
          rotation: i % 2 === 0 ? 18 : -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.contact-address-card',
            start: 'top 95%',
            end: 'bottom 60%',
            scrub: 0.6,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="w-full bg-cream text-espresso">
      <div className="spread pb-14 pt-8 lg:pb-20 lg:pt-12">
        {/* Burrow giant coral arch framing the 4 desks */}
        <section className="contact-arch-panel rounded-[40px] bg-coral p-6 text-espresso sm:rounded-[64px] sm:p-12 lg:p-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-cream px-3.5 py-1 font-mono-label text-[13px] text-espresso">
              Direct email desks
            </span>
            <h1 className="mt-4 font-display text-[clamp(2.4rem,5.2vw,3.9rem)] leading-[0.98] tracking-[-0.035em] text-espresso">
              Write to the right desk.
            </h1>
            <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-espresso/85">
              Pick a desk below to open a pre-addressed email to{' '}
              <span className="font-mono-label font-medium text-espresso">{snapshot.site.email}</span>.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {AUDIENCES.map((item) => {
              const href = `mailto:${snapshot.site.email}?subject=${encodeURIComponent(item.subject)}`;
              return (
                <article
                  key={item.key}
                  className="flex flex-col justify-between rounded-[28px] bg-cream p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-mono-label text-[14px] font-medium tabular-nums ${item.tone}`}
                      >
                        {item.code}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-[26px] leading-tight text-espresso">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 font-mono-label text-[13px] text-brass-ink">
                      Goes to {item.routeTo}
                    </p>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                      {item.detail}
                    </p>
                  </div>

                  <div className="mt-6">
                    <a href={href} className="btn-arch-dark">
                      Email desk →
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Campus address & Instagram card */}
        <section className="contact-address-card mt-8 rounded-[32px] bg-oat p-7 sm:p-10">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-label text-[13px] text-brass-ink">Verified campus address</p>
              <p className="mt-2 max-w-[54ch] text-[18px] leading-snug text-espresso">
                {snapshot.site.address}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <a
                  href={snapshot.site.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center font-mono-label text-[14px] font-medium text-espresso underline decoration-coral decoration-2 underline-offset-[5px] hover:text-brass-ink"
                >
                  Instagram {snapshot.site.instagram}
                </a>
                <SourceChip
                  source="Epiphany 8.1 p.49"
                  label="[p.49]"
                  epiphanyPage={49}
                  note="Email address verified in the published PDF."
                />
              </div>
            </div>

            <div aria-hidden="true" className="hidden items-end gap-3 sm:flex">
              <span className="contact-shape h-9 w-9 rotate-12 rounded-[10px] bg-mustard" />
              <span className="contact-shape h-12 w-12 rounded-t-full bg-coral" />
              <span className="contact-shape h-8 w-8 rounded-full bg-sage-chip" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
