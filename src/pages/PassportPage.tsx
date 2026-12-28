import { Suspense, lazy, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteContent } from '@/lib/cms-store';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
  type Activity,
} from '@/components/kibo-ui/contribution-graph';
import { ChapterCardModal } from '@/components/ChapterCardModal';
import { SourceChip } from '@/components/SourceChip';
import type { LocalRsvp, MarginNoteDraft } from '@/types/snapshot';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const BoardingPass = lazy(() => import('@/components/kokonutui/boarding-pass'));
const SignaturePad = lazy(() => import('@/components/kokonutui/signature-pad'));

interface PassportStamp {
  id: string;
  chapterCode: string;
  title: string;
  dateLabel: string;
  isoDate: string;
  source: string;
  epiphanyPage: number;
}

const STAMPS_STORAGE_KEY = 'ewt_passport_stamps_v2';
const RSVP_STORAGE_KEY = 'ewt_calendar_rsvps_v1';
const MARGIN_NOTES_KEY = 'ewt_margin_notes_v1';

const CHAPTER_ISO_MAP: Record<string, string> = {
  karnival: '2026-07-03',
  'trishool-3': '2026-07-17',
  orientation: '2026-07-24',
  'school-visits': '2026-08-01',
  'pen-and-pixel': '2026-08-07',
  'rakhi-stall': '2026-08-21',
  'swachhata-pakhwada': '2026-09-05',
  'save-art-foundation': '2026-09-12',
  awareness: '2026-08-14',
  'bhajan-sandhya': '2026-10-01',
};

const BADGE_TONES = [
  'bg-coral text-espresso',
  'bg-mustard text-espresso',
  'bg-sky-chip text-espresso',
  'bg-sage-chip text-espresso',
  'bg-orchid-chip text-espresso',
];

export default function PassportPage() {
  const cms = useSiteContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const [stamps, setStamps] = useLocalStorageState<PassportStamp[]>(STAMPS_STORAGE_KEY, []);
  const [rsvps] = useLocalStorageState<LocalRsvp[]>(RSVP_STORAGE_KEY, []);
  const [notes, setNotes] = useLocalStorageState<MarginNoteDraft[]>(MARGIN_NOTES_KEY, []);
  const [displayName, setDisplayName] = useState('');
  const [cardOpen, setCardOpen] = useState(false);

  const chapterStamps = useMemo<PassportStamp[]>(
    () =>
      cms.storyChapters.map((ch) => ({
        id: ch.slug,
        chapterCode: ch.chapterCode,
        title: ch.title,
        dateLabel: ch.date,
        isoDate: CHAPTER_ISO_MAP[ch.slug] ?? '2026-09-19',
        source: ch.source,
        epiphanyPage: Number(ch.epiphanyPage.replace(/\D/g, '')) || 31,
      })),
    [cms.storyChapters],
  );

  const [noteChapter, setNoteChapter] = useState(() => cms.storyChapters[0]?.slug ?? 'karnival');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  usePageMeta(
    'Volunteer passport',
    'Stamp all 10 chapters of The Open Book, check your odd-semester grid, queue a margin note, and save a 9:16 chapter card.',
  );

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.pass-dot-a', {
        y: -26,
        rotation: 28,
        ease: 'none',
        scrollTrigger: {
          trigger: '.pass-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });
      gsap.to('.pass-dot-b', {
        y: 22,
        rotation: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: '.pass-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      });

      gsap.fromTo(
        '.sig-sticker',
        { rotation: -2.4, y: 24, scale: 0.96 },
        {
          rotation: -0.5,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#margin-wall-heading',
            start: 'top 90%',
            end: 'top 42%',
            scrub: 0.6,
          },
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const activities = useMemo<Activity[]>(() => {
    const counts = new Map<string, number>();
    for (const stamp of stamps) counts.set(stamp.isoDate, (counts.get(stamp.isoDate) ?? 0) + 1);
    for (const note of notes) counts.set(note.createdAt, (counts.get(note.createdAt) ?? 0) + 1);

    const start = new Date('2026-06-29T00:00:00Z');
    const out: Activity[] = [];
    for (let i = 0; i < 14 * 7; i += 1) {
      const iso = new Date(start.getTime() + i * 86400000).toISOString().slice(0, 10);
      const count = counts.get(iso) ?? 0;
      const level = count === 0 ? 0 : Math.min(4, count + 1);
      out.push({ date: iso, count, level });
    }
    return out;
  }, [stamps, notes]);

  const stampedIds = new Set(stamps.map((s) => s.id));

  function toggleStamp(chapter: PassportStamp) {
    setStamps((prev) =>
      prev.some((s) => s.id === chapter.id)
        ? prev.filter((s) => s.id !== chapter.id)
        : [...prev, chapter],
    );
  }

  function handleNoteSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (noteText.trim().length < 5) return;
    const entry: MarginNoteDraft = {
      id: `${Date.now()}`,
      slug: noteChapter,
      authorLabel: noteAuthor.trim() || 'Anonymous reader',
      text: noteText.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending-moderation',
    };
    setNotes((prev) => [entry, ...prev]);
    setNoteText('');
    setNoteAuthor('');
    setNoteSaved(true);
  }

  return (
    <div ref={rootRef}>
      {/* Kilnfield dark espresso opener */}
      <section className="pass-hero relative w-full overflow-hidden bg-espresso text-cream">
        <span
          aria-hidden="true"
          className="pass-dot-a pointer-events-none absolute right-[8%] top-12 hidden h-20 w-20 rounded-full bg-coral/90 lg:block"
        />
        <span
          aria-hidden="true"
          className="pass-dot-b pointer-events-none absolute right-[21%] top-[104px] hidden h-10 w-10 rotate-12 rounded-[10px] bg-mustard lg:block"
        />

        <div className="spread relative pb-14 pt-[104px] lg:pb-20 lg:pt-[124px]">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center rounded-full bg-coral px-3.5 py-1 font-mono-label text-[13px] font-medium text-espresso">
                Vol. 2026-27 pass
              </span>
              <h1 className="mt-4 font-zine text-[clamp(2.6rem,5.8vw,4.6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-cream">
                Volunteer{' '}
                <span className="font-brush font-normal tracking-[0.01em] text-coral">
                  passport
                </span>
              </h1>
              <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-cream/80">
                Mark the chapters you read or joined, leave a note on the margin wall, and download a 9:16 chapter card.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCardOpen(true)}
              className="btn-arch shrink-0"
            >
              Download chapter card
            </button>
          </div>

          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] bg-cream p-5 text-espresso">
              <dt className="font-mono-label text-[13px] text-ink-2">Chapter stamps</dt>
              <dd className="mt-2 font-display text-[40px] leading-none text-coral tabular-nums">
                {stamps.length} / {chapterStamps.length}
              </dd>
            </div>
            <div className="rounded-[24px] bg-oat p-5 text-espresso">
              <dt className="font-mono-label text-[13px] text-ink-2">Saved RSVPs</dt>
              <dd className="mt-2 font-display text-[40px] leading-none text-espresso tabular-nums">
                {rsvps.length}
              </dd>
            </div>
            <div className="rounded-[24px] bg-oat p-5 text-espresso">
              <dt className="font-mono-label text-[13px] text-ink-2">Margin notes</dt>
              <dd className="mt-2 font-display text-[40px] leading-none text-espresso tabular-nums">
                {notes.length}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Graph-paper studio band: Contribution graph + Boarding pass */}
      <section className="w-full bg-cream graph-paper text-espresso">
        <div className="spread py-14 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 rounded-[28px] border border-rule bg-cream p-5 sm:rounded-[32px] sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-[24px] leading-tight text-espresso sm:text-[28px]">
                  Odd-semester stamp graph
                </h2>
                <span className="stamp-tentative">On this device</span>
              </div>
              <p className="mt-2 text-[15px] text-ink-2">
                Your stamps and drafted notes stay locally in this browser.
              </p>

              <div className="mt-5 overflow-x-auto pb-2 sm:mt-6">
                <ContributionGraph
                  data={activities}
                  blockSize={13}
                  blockMargin={3}
                  blockRadius={3}
                  fontSize={12}
                  labels={{
                    totalCount: '{{count}} recorded marks in {{year}}',
                    legend: { less: 'Open', more: 'Stamped' },
                  }}
                >
                  <ContributionGraphCalendar className="text-ink-2">
                    {({ activity, dayIndex, weekIndex }) => (
                      <ContributionGraphBlock
                        activity={activity}
                        dayIndex={dayIndex}
                        weekIndex={weekIndex}
                        className="stroke-rule data-[level='0']:fill-oat data-[level='1']:fill-coral/35 data-[level='2']:fill-coral/60 data-[level='3']:fill-coral/85 data-[level='4']:fill-espresso"
                      />
                    )}
                  </ContributionGraphCalendar>
                  <ContributionGraphFooter className="mt-4 flex-wrap gap-2 font-mono-label text-[13px]">
                    <ContributionGraphTotalCount />
                    <ContributionGraphLegend />
                  </ContributionGraphFooter>
                </ContributionGraph>
              </div>
            </div>

            <div className="flex min-w-0 items-center justify-center overflow-x-auto rounded-[28px] bg-oat p-4 sm:rounded-[32px] sm:p-8 lg:col-span-5">
              <Suspense fallback={<div className="h-64 w-full rounded-3xl bg-cream" aria-busy="true" />}>
                <BoardingPass
                  className="min-w-0"
                  flight={{
                    airline: 'TCET-EWT',
                    number: 'VOL 8.1',
                    from: { code: 'TCET', city: 'Kandivali', time: '09:30' },
                    to: { code: 'EWT', city: 'Field Drive', time: '12:30' },
                    date: 'Odd Sem 2026',
                    gate: `CH ${String(stamps.length).padStart(2, '0')}`,
                    boards: 'Sat',
                    seat: '2627',
                    group: 'OPEN',
                    passenger: displayName.trim() || 'Reader',
                    status: stamps.length >= 3 ? 'boarding' : 'on-time',
                    note: `${stamps.length} of ${chapterStamps.length} chapters stamped`,
                  }}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* SCRAWL numbered circle stamp cards */}
      <section aria-labelledby="stamps-heading" className="w-full bg-oat text-espresso">
        <div className="spread py-14 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-4">
              <h2 id="stamps-heading" className="font-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.04] tracking-[-0.03em] text-espresso">
                Ten-chapter stamp book
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
                Pick a chapter from Epiphany Vol. 8.1 to stamp it. Add your name below to print it on your chapter card.
              </p>

              <div className="mt-6 rounded-[24px] bg-cream p-5">
                <label htmlFor="passport-name" className="font-mono-label text-[13px] text-ink-2">
                  Optional name on chapter card
                </label>
                <input
                  id="passport-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Leave blank for Reader"
                  className="register-input mt-2"
                />

                <button
                  type="button"
                  onClick={() => setCardOpen(true)}
                  className="btn-arch mt-5 w-full"
                >
                  Preview 9:16 card
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
              {chapterStamps.map((chapter, idx) => {
                const active = stampedIds.has(chapter.id);
                const badgeTone = active ? 'bg-coral text-espresso' : BADGE_TONES[idx % BADGE_TONES.length];
                return (
                  <article
                    key={chapter.id}
                    className={cn(
                      'flex flex-col justify-between rounded-[26px] p-5 transition-colors duration-200',
                      active
                        ? 'bg-espresso text-cream'
                        : 'border border-rule bg-cream text-espresso',
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono-label text-[13px] font-medium tabular-nums',
                            badgeTone,
                          )}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        {active && (
                          <span className="inline-flex -rotate-2 items-center rounded-full border border-coral px-3 py-1 font-mono-label text-[13px] text-coral">
                            Stamped
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-[22px] leading-snug">
                        <Link
                          to={`/stories/${chapter.id}`}
                          className={cn(
                            'inline-flex min-h-[36px] items-center underline-offset-[4px] hover:underline',
                            active ? 'text-cream' : 'text-espresso',
                          )}
                        >
                          {chapter.title}
                        </Link>
                      </h3>

                      <div
                        className={cn(
                          'mt-2 flex flex-wrap items-center gap-2 font-mono-label text-[13px] tabular-nums',
                          active ? 'text-cream/75' : 'text-ink-2',
                        )}
                      >
                        <span>{chapter.dateLabel}</span>
                        <SourceChip
                          source={chapter.source}
                          epiphanyPage={chapter.epiphanyPage}
                          tone={active ? 'dark' : 'paper'}
                        />
                      </div>
                    </div>

                    <div className="mt-5">
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleStamp(chapter)}
                        className={cn(
                          'btn-press inline-flex min-h-[44px] w-full items-center justify-center rounded-full px-4 font-mono-label text-[13px] font-medium',
                          active
                            ? 'bg-coral text-espresso hover:bg-coral-hover'
                            : 'bg-oat text-espresso hover:bg-espresso hover:text-cream',
                        )}
                      >
                        {active ? 'Remove stamp' : 'Stamp chapter'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Margin Wall note composer + SignaturePad */}
      <section aria-labelledby="margin-wall-heading" className="w-full bg-cream text-espresso">
        <div className="spread py-14 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <span className="stamp-tentative">After faculty review</span>
              <h2 id="margin-wall-heading" className="mt-4 font-display text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.04] tracking-[-0.03em] text-espresso">
                Margin wall
              </h2>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-2">
                Leave a note on a chapter you attended or read. Faculty review notes before publishing them.
              </p>

              <div className="sig-sticker paper-cut mt-8 border border-rule">
                <div className="px-2 pt-2">
                  <p className="font-display text-[22px] leading-snug text-espresso">Sign your page</p>
                  <p className="mt-1 max-w-[38ch] text-[14px] leading-relaxed text-ink-2">
                    A pen stroke for the margin. It stays on this device and travels nowhere.
                  </p>
                </div>
                <Suspense fallback={<p className="mt-4 px-2 pb-2 text-[13px] text-ink-2">Opening the pen</p>}>
                  <div className="mt-4">
                    <SignaturePad
                      label="Sign your page in the margin"
                      onChange={setSignature}
                      className="border-rule bg-cream"
                    />
                  </div>
                </Suspense>
                {signature && (
                  <p role="status" className="mt-3 px-2 pb-1 font-mono-label text-[13px] text-brass-ink">
                    Inked on this device
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              <form onSubmit={handleNoteSubmit} className="space-y-5 rounded-[32px] bg-oat p-6 sm:p-8">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="mw-chapter" className="font-mono-label text-[13px] text-ink-2">
                      Chapter
                    </label>
                    <select
                      id="mw-chapter"
                      value={noteChapter}
                      onChange={(e) => setNoteChapter(e.target.value)}
                      className="register-input mt-1.5"
                    >
                      {cms.storyChapters.map((ch) => (
                        <option key={ch.slug} value={ch.slug}>
                          {ch.chapterCode} · {ch.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="mw-author" className="font-mono-label text-[13px] text-ink-2">
                      Your name or Anonymous
                    </label>
                    <input
                      id="mw-author"
                      type="text"
                      value={noteAuthor}
                      onChange={(e) => setNoteAuthor(e.target.value)}
                      placeholder="Anonymous reader"
                      className="register-input mt-1.5"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mw-text" className="font-mono-label text-[13px] text-ink-2">
                    Your reflection
                  </label>
                  <textarea
                    id="mw-text"
                    rows={3}
                    required
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="One specific observation from this drive or article"
                    className="register-input mt-1.5 min-h-[88px] resize-y"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button type="submit" className="btn-arch-dark">
                    Queue note for review
                  </button>
                  {noteSaved && (
                    <p role="status" className="font-mono-label text-[13px] text-espresso">
                      Saved to your pending queue.
                    </p>
                  )}
                </div>
              </form>

              {notes.length > 0 ? (
                <ul className="mt-6 space-y-3">
                  {notes.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-[22px] border border-rule bg-cream p-5 text-[15px]"
                    >
                      <div className="flex flex-wrap justify-between gap-2 font-mono-label text-[13px] text-ink-2">
                        <span>
                          {entry.authorLabel} · {entry.slug}
                        </span>
                        <span>Pending review · {entry.createdAt}</span>
                      </div>
                      <p className="mt-2 text-espresso">{entry.text}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-6 rounded-[22px] bg-oat/70 p-5 text-[14px] text-ink-2">
                  No margin notes yet. Faculty review notes before they appear here.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <ChapterCardModal
        open={cardOpen}
        onClose={() => setCardOpen(false)}
        displayName={displayName}
        stampsCount={stamps.length}
      />
    </div>
  );
}
