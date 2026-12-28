import { Suspense, lazy, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTER_BY_SLUG } from '@/data/snapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useLocalStorageState } from '@/hooks/useLocalStorageState';
import { SourceChip } from '@/components/SourceChip';
import { ConsentGatePlate } from '@/components/ConsentGatePlate';
import { ScrollProgress } from '@/components/ui/scroll-progress';
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogImage,
  MorphingDialogTrigger,
} from '@/components/ui/morphing-dialog';
import { useSiteContent } from '@/lib/cms-store';
import type { MarginNoteDraft } from '@/types/snapshot';
import { getSafePublicImage } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const CardFlip = lazy(() => import('@/components/kokonutui/card-flip'));

const MARGIN_NOTES_KEY = 'ewt_margin_notes_v1';

export default function StoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const cms = useSiteContent();
  const chapter = slug
    ? cms.storyChapters.find((item) => item.slug === slug) ?? CHAPTER_BY_SLUG.get(slug)
    : undefined;
  const [notes, setNotes] = useLocalStorageState<MarginNoteDraft[]>(MARGIN_NOTES_KEY, []);
  const [authorLabel, setAuthorLabel] = useState('');
  const [noteText, setNoteText] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  usePageMeta(
    chapter ? chapter.title : 'Chapter not found',
    chapter ? `${chapter.title}. Problem, action, and result from ${chapter.source}.` : 'Chapter lookup.',
  );

  useEffect(() => {
    if (!chapter || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !articleRef.current) {
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.story-hero-card',
        { scale: 0.96, rotation: -1.5 },
        {
          scale: 1,
          rotation: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.story-hero-card', start: 'top 90%', end: 'top 25%', scrub: 0.6 },
        },
      );
    }, articleRef);
    return () => ctx.revert();
  }, [chapter]);

  if (!chapter) {
    return (
      <div className="spread py-20">
        <h1 className="font-display text-[40px] text-espresso">That chapter is not in this volume</h1>
        <p className="mt-3 max-w-[48ch] text-[16px] text-ink-2">
          Go back to the stories index for the 10 chapters from Epiphany Vol. 8.1.
        </p>
        <Link to="/stories" className="btn-arch mt-6">
          Back to stories
        </Link>
      </div>
    );
  }

  const index = cms.storyChapters.findIndex((item) => item.slug === chapter.slug);
  const prevChapter = index > 0 ? cms.storyChapters[index - 1] : null;
  const nextChapter = index < cms.storyChapters.length - 1 ? cms.storyChapters[index + 1] : null;
  const safeHero = chapter.consentVerified ? getSafePublicImage(chapter.heroImage) : null;
  const chapterNotes = notes.filter((n) => n.slug === chapter.slug);
  const pdfPageMatch = chapter.epiphanyPage.match(/\d+/);
  const pdfPageNum = pdfPageMatch ? Number(pdfPageMatch[0]) : 31;

  function handleNoteSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (noteText.trim().length < 5) return;
    const entry: MarginNoteDraft = {
      id: `${Date.now()}`,
      slug: chapter!.slug,
      authorLabel: authorLabel.trim() || 'Anonymous reader',
      text: noteText.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending-moderation',
    };
    setNotes((prev) => [entry, ...prev]);
    setNoteText('');
    setAuthorLabel('');
    setNoteSaved(true);
  }

  return (
    <article ref={articleRef} className="relative w-full bg-cream text-espresso">
      {/* Reading progress bar below floating header */}
      <div className="sticky top-0 z-20 h-1 w-full bg-oat">
        <ScrollProgress className="h-1 bg-coral" />
      </div>

      <div className="spread py-10 lg:py-16">
        <Link
          to="/stories"
          className="inline-flex min-h-[42px] items-center rounded-full bg-oat px-5 text-[14px] font-medium text-espresso transition-colors duration-150 hover:bg-coral/25"
        >
          ← All chapters
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-12">
          {/* Main lookbook monograph column */}
          <div className="lg:col-span-8">
            <header>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-coral px-3.5 py-1 font-mono-label text-[13px] font-medium text-espresso">
                  {chapter.chapterCode}
                </span>
                <span className="rounded-full bg-oat px-3.5 py-1 font-mono-label text-[13px] text-ink-2">
                  {chapter.date} · {chapter.category}
                </span>
              </div>
              <h1 className="mt-5 font-poster text-[clamp(3rem,6.4vw,5.2rem)] font-black uppercase leading-[0.88] tracking-[-0.015em] text-espresso">
                {chapter.title}
              </h1>
            </header>

            {chapter.attributionNote && (
              <div className="mt-6 rounded-[20px] bg-mustard/25 p-4 text-[14px] text-espresso">
                {chapter.attributionNote}
              </div>
            )}

            <div className="mt-8">
              {safeHero ? (
                <MorphingDialog transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                  <MorphingDialogTrigger
                    aria-label={`Enlarge photo: ${chapter.heroAlt}`}
                    className="story-hero-card paper-cut block w-full cursor-zoom-in will-change-transform"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-oat">
                      <MorphingDialogImage
                        src={safeHero}
                        alt={chapter.heroAlt}
                        className="h-full w-full object-cover object-[50%_16%]"
                      />
                    </div>
                  </MorphingDialogTrigger>
                  <MorphingDialogContainer>
                    <MorphingDialogContent className="relative max-w-4xl overflow-hidden rounded-[24px] bg-white p-3">
                      <MorphingDialogImage
                        src={safeHero}
                        alt={chapter.heroAlt}
                        className="max-h-[82vh] w-full rounded-[16px] object-contain"
                      />
                      <MorphingDialogClose className="absolute right-5 top-5 rounded-full bg-oat px-4 py-1.5 font-mono-label text-[13px] text-espresso" />
                    </MorphingDialogContent>
                  </MorphingDialogContainer>
                </MorphingDialog>
              ) : (
                <ConsentGatePlate
                  title={`${chapter.title} photos withheld`}
                  source={chapter.source}
                  reason={chapter.consentReason}
                />
              )}
            </div>

            {/* SCRAWL bold numbered 01 / 02 / 03 blocks */}
            <section className="mt-12 space-y-4" aria-label="Chapter narrative">
              {[
                { num: '1', bg: 'bg-mustard', label: 'Problem', text: chapter.problem },
                { num: '2', bg: 'bg-coral', label: 'What we did', text: chapter.action },
                { num: '3', bg: 'bg-sage-chip', label: 'What changed', text: chapter.changed },
              ].map((step) => (
                <div
                  key={step.num}
                  className="grid gap-4 rounded-[26px] bg-oat p-6 sm:grid-cols-12 sm:items-start sm:p-7"
                >
                  <div className="flex items-center gap-3 sm:col-span-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono-label text-[14px] font-medium text-espresso ${step.bg}`}
                    >
                      {step.num}
                    </span>
                    <p className="font-display text-[20px] text-espresso">{step.label}</p>
                  </div>
                  <p className="text-[16px] leading-relaxed text-espresso/90 sm:col-span-8">
                    {step.text}
                  </p>
                </div>
              ))}
            </section>

            {chapter.consentVerified && chapter.gallery.length > 1 && (
              <section className="mt-14" aria-labelledby="gallery-heading">
                <h2 id="gallery-heading" className="font-display text-[28px] text-espresso">
                  Additional frames
                </h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {chapter.gallery
                    .filter((g) => getSafePublicImage(g.src))
                    .map((item, idx) => (
                      <div
                        key={item.src}
                        className={`paper-cut transition-transform duration-300 hover:rotate-0 ${
                          idx % 2 === 0 ? 'sm:-rotate-[1deg]' : 'sm:rotate-[1deg]'
                        }`}
                      >
                        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[14px] bg-oat p-2">
                          <img
                            src={item.src}
                            alt={item.alt}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full rounded-[8px] object-contain"
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {chapter.artifacts && chapter.artifacts.length > 0 && (
              <section className="mt-14 border-t border-rule pt-10" aria-labelledby="artifacts-heading">
                <h2 id="artifacts-heading" className="font-display text-[28px] text-espresso">
                  Margin artifacts
                </h2>
                <p className="mt-2 text-[15px] text-ink-2">
                  Click any card to flip it and check the source text.
                </p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {chapter.artifacts.map((artifact) => (
                    <Suspense
                      key={artifact.frontLabel}
                      fallback={<div className="h-[190px] rounded-[24px] bg-oat" aria-busy="true" />}
                    >
                      <CardFlip
                        label={`${artifact.frontLabel} artifact card`}
                        className="h-[190px] w-full"
                        faceClassName="rounded-[24px] border border-rule bg-oat p-5"
                        front={
                          <div className="flex h-full flex-col justify-between text-left">
                            <span className="font-mono-label text-[13px] text-ink-2">
                              {artifact.frontLabel}
                            </span>
                            <p className="font-display text-[22px] leading-snug text-espresso">
                              {artifact.frontText}
                            </p>
                            <span className="font-mono-label text-[13px] text-brass-ink">
                              {artifact.language} · Turn over
                            </span>
                          </div>
                        }
                        back={
                          <div className="flex h-full flex-col justify-between text-left">
                            <span className="font-mono-label text-[13px] text-brass-ink">
                              Source transcription
                            </span>
                            <p className="font-sans text-[14px] leading-relaxed text-espresso">
                              {artifact.backText}
                            </p>
                            <span className="font-mono-label text-[13px] text-espresso">
                              {artifact.source}
                            </span>
                          </div>
                        }
                      />
                    </Suspense>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-14 rounded-[32px] bg-oat p-6 sm:p-8" aria-labelledby="margin-wall-heading">
              <h2 id="margin-wall-heading" className="font-display text-[28px] text-espresso">
                Leave a margin reflection
              </h2>
              <p className="mt-2 max-w-[56ch] text-[15px] text-ink-2">
                Public notes appear after faculty or admins approve them. Drafts stay on this device.
              </p>

              <form onSubmit={handleNoteSubmit} className="mt-6 space-y-5">
                <div>
                  <label htmlFor="margin-author" className="text-[14px] font-medium text-espresso">
                    First name or Anonymous
                  </label>
                  <input
                    id="margin-author"
                    type="text"
                    value={authorLabel}
                    onChange={(e) => setAuthorLabel(e.target.value)}
                    placeholder="Anonymous reader"
                    className="register-input mt-1.5"
                  />
                </div>
                <div>
                  <label htmlFor="margin-note" className="text-[14px] font-medium text-espresso">
                    Your reflection
                  </label>
                  <textarea
                    id="margin-note"
                    rows={2}
                    required
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="One observation from this drive"
                    className="register-input mt-1.5 min-h-[76px] resize-y"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <button type="submit" className="btn-arch-dark">
                    Queue draft for moderation
                  </button>
                  {noteSaved && (
                    <p role="status" className="font-mono-label text-[13px] text-brass-ink">
                      Saved locally. Pending faculty review.
                    </p>
                  )}
                </div>
              </form>

              {chapterNotes.length > 0 && (
                <ul className="mt-6 divide-y divide-rule border-t border-rule">
                  {chapterNotes.map((entry) => (
                    <li key={entry.id} className="py-4 text-[15px]">
                      <div className="flex flex-wrap justify-between gap-2 font-mono-label text-[13px] text-ink-2">
                        <span>{entry.authorLabel}</span>
                        <span>Pending review · {entry.createdAt}</span>
                      </div>
                      <p className="mt-1.5 text-espresso">{entry.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Sticky Burrow warm oat field-log sidebar */}
          <aside className="lg:col-span-4">
            <div className="rounded-[28px] bg-oat p-6 lg:sticky lg:top-24">
              <span className="inline-flex rounded-full bg-cream px-3.5 py-1 font-mono-label text-[13px] text-espresso">
                Field record
              </span>
              <dl className="mt-5 divide-y divide-espresso/15 text-[14px]">
                <div className="flex justify-between gap-3 py-3">
                  <dt className="font-mono-label text-[13px] text-ink-2">Date</dt>
                  <dd className="text-right font-medium text-espresso tabular-nums">
                    {chapter.fieldLog.day}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="font-mono-label text-[13px] text-ink-2">Place</dt>
                  <dd className="text-right text-espresso">{chapter.fieldLog.place}</dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="font-mono-label text-[13px] text-ink-2">Partner</dt>
                  <dd className="text-right text-espresso">{chapter.fieldLog.partner}</dd>
                </div>
                <div className="flex justify-between gap-3 py-3">
                  <dt className="font-mono-label text-[13px] text-ink-2">Source</dt>
                  <dd className="text-right">
                    <SourceChip
                      source={chapter.source}
                      label={`[${chapter.epiphanyPage}]`}
                      epiphanyPage={pdfPageNum}
                    />
                  </dd>
                </div>
              </dl>

              <div className="mt-6 rounded-[20px] bg-coral p-5 text-espresso">
                <p className="font-mono-label text-[13px]">Primary publication</p>
                <Link
                  to={`/epiphany?page=${pdfPageNum}`}
                  className="mt-1 inline-flex min-h-[40px] items-center font-display text-[20px] underline decoration-espresso/50 underline-offset-[5px] hover:decoration-espresso"
                >
                  Open Epiphany {chapter.epiphanyPage} →
                </Link>
              </div>

              <Link to="/passport" className="btn-arch-dark mt-5 w-full">
                Share chapter card
              </Link>
            </div>
          </aside>
        </div>

        <nav
          aria-label="Chapter navigation"
          className="mt-16 grid gap-4 border-t border-rule pt-8 sm:grid-cols-2"
        >
          <div>
            {prevChapter && (
              <Link
                to={`/stories/${prevChapter.slug}`}
                className="group block rounded-[24px] bg-oat p-5 transition-colors duration-150 hover:bg-[#E2D6C2]"
              >
                <span className="font-mono-label text-[13px] text-ink-2">
                  ← Previous · {prevChapter.chapterCode}
                </span>
                <span className="mt-1.5 block font-display text-[22px] text-espresso group-hover:text-brass-ink">
                  {prevChapter.title}
                </span>
              </Link>
            )}
          </div>
          <div className="sm:text-right">
            {nextChapter && (
              <Link
                to={`/stories/${nextChapter.slug}`}
                className="group block rounded-[24px] bg-oat p-5 transition-colors duration-150 hover:bg-[#E2D6C2]"
              >
                <span className="font-mono-label text-[13px] text-ink-2">
                  Next · {nextChapter.chapterCode} →
                </span>
                <span className="mt-1.5 block font-display text-[22px] text-espresso group-hover:text-brass-ink">
                  {nextChapter.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </article>
  );
}
