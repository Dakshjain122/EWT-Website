import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SourceChip } from '@/components/SourceChip';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

const PageFlip = lazy(() => import('@/components/kokonutui/page-flip'));

const TOTAL_PAGES = 50;

function pageUrl(pageNum: number): string {
  return `/epiphany/pages/page-${String(pageNum).padStart(2, '0')}.webp`;
}

function parseFirstPdfPage(spec: string): number {
  const m = spec.match(/\d+/);
  if (!m) return 1;
  return Math.max(1, Math.min(TOTAL_PAGES, Number(m[0])));
}

export default function EpiphanyPage() {
  const snapshot = useSnapshot();
  const { epiphany } = snapshot;
  const [searchParams] = useSearchParams();
  const queryPage = Number(searchParams.get('page') ?? '');
  const initialNum =
    Number.isFinite(queryPage) && queryPage >= 1 && queryPage <= TOTAL_PAGES ? queryPage : 1;

  const [currentPage, setCurrentPage] = useState(initialNum);
  const [jumpKey, setJumpKey] = useState(0);
  const [readerUnavailable, setReaderUnavailable] = useState(false);
  const [activeRowIndex, setActiveRowIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  usePageMeta(
    'Epiphany Vol. 8.1',
    'Education Today, Empowerment Tomorrow. A 50-page flipbook reader, downloadable web PDF, and article-to-drive index linking to PDF pages p.31 to p.41.',
  );

  useEffect(() => {
    if (Number.isFinite(queryPage) && queryPage >= 1 && queryPage <= TOTAL_PAGES) {
      setCurrentPage(queryPage);
      setJumpKey((k) => k + 1);
    }
  }, [queryPage]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.cover-float', {
        y: -28,
        rotation: 2.5,
        ease: 'none',
        scrollTrigger: { trigger: '.zine-hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const flipPages = useMemo(
    () =>
      Array.from({ length: TOTAL_PAGES }, (_, idx) => {
        const num = idx + 1;
        return (
          <div
            key={`epiphany-page-${num}`}
            className="relative flex size-full items-center justify-center overflow-hidden bg-cream"
          >
            <img
              src={pageUrl(num)}
              alt={`Epiphany Volume 8.1 page ${num} of ${TOTAL_PAGES}`}
              loading={num <= 3 ? 'eager' : 'lazy'}
              width={596}
              height={843}
              onError={() => setReaderUnavailable(true)}
              className="h-full w-full select-none object-contain"
              draggable={false}
            />
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-cream/95 px-2.5 py-0.5 font-mono-label text-[13px] text-ink-2">
              p.{num}
            </span>
          </div>
        );
      }),
    [],
  );

  function jumpToPage(pageNum: number) {
    const safe = Math.max(1, Math.min(TOTAL_PAGES, pageNum));
    setCurrentPage(safe);
    setJumpKey((k) => k + 1);
    const readerEl = document.getElementById('epiphany-flip-reader');
    if (readerEl) readerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') {
        setCurrentPage((p) => {
          const next = Math.min(TOTAL_PAGES, p + 1);
          if (next !== p) setJumpKey((k) => k + 1);
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        setCurrentPage((p) => {
          const prev = Math.max(1, p - 1);
          if (prev !== p) setJumpKey((k) => k + 1);
          return prev;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activeRow = epiphany.articleDriveIndex[activeRowIndex] ?? epiphany.articleDriveIndex[0];

  return (
    <div ref={rootRef} className="overflow-x-clip bg-cream text-espresso">
      {/* Dark espresso hero with tilted floating cover */}
      <section className="zine-hero relative w-full bg-espresso py-14 text-cream lg:py-20">
        <div className="spread grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full bg-mustard px-4 py-1.5 font-mono-label text-[13px] font-medium text-espresso">
              {epiphany.pages} pages · {epiphany.pdfSizeMB} MB PDF · Edited by {epiphany.author}
            </span>
            <h1 className="mt-5 font-display text-[clamp(2.75rem,6vw,4.75rem)] font-medium uppercase leading-[0.95] tracking-[-0.035em] text-cream">
              Epiphany Vol. {epiphany.volume}
            </h1>
            <p className="mt-5 max-w-[50ch] text-[17px] leading-relaxed text-cream/80">
              {epiphany.theme}. All 50 pages of the 2026-27 web edition are open to flip through below or download as a PDF. References use PDF page numbers{' '}
              <SourceChip
                tone="dark"
                source="EPIPHANY-INDEX.md"
                label="[IDX]"
                note="Uses PDF page numbers because the printed table of contents drifts after p.26."
              />
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#epiphany-flip-reader" className="btn-arch">
                Jump to reader
              </a>
              <a
                href={`/${epiphany.pdfFilename}`}
                download
                className="inline-flex min-h-[52px] items-center justify-center rounded-[10px_10px_26px_26px] bg-oat px-6 text-[15px] font-medium text-espresso transition-colors duration-150 hover:bg-cream"
              >
                Download PDF ({epiphany.pdfSizeMB} MB)
              </a>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="cover-float paper-cut w-full max-w-[300px] -rotate-[2.5deg] p-3 will-change-transform">
              <img
                src="/images/epiphany_cover.png"
                alt="Epiphany Volume 8.1 cover"
                width={849}
                height={1200}
                className="h-auto w-full rounded-[12px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio flipbook spread */}
      <section
        id="epiphany-flip-reader"
        aria-labelledby="reader-heading"
        className="graph-paper w-full py-14 lg:py-20"
      >
        <div className="spread">
          <div className="rounded-[34px] bg-oat p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-espresso/15 pb-5 sm:flex-row sm:items-end">
              <div>
                <h2 id="reader-heading" className="font-display text-[30px] leading-tight text-espresso">
                  In-site flipbook reader
                </h2>
                <p className="mt-1 font-mono-label text-[13px] text-ink-2">
                  Use ArrowLeft / ArrowRight or drag a page corner
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => jumpToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-cream px-5 font-mono-label text-[13px] text-espresso disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="min-w-[88px] text-center font-mono-label text-[13px] text-espresso tabular-nums">
                  p.{currentPage} / {TOTAL_PAGES}
                </span>
                <button
                  type="button"
                  onClick={() => jumpToPage(currentPage + 1)}
                  disabled={currentPage >= TOTAL_PAGES}
                  aria-label="Next page"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-cream px-5 font-mono-label text-[13px] text-espresso disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { label: 'Cover p.1', page: 1 },
                { label: 'About p.3', page: 3 },
                { label: 'President p.28', page: 28 },
                { label: 'Karnival p.31', page: 31 },
                { label: 'Orientation p.34', page: 34 },
                { label: 'Rakhi p.37', page: 37 },
                { label: 'Bhajan p.41', page: 41 },
                { label: 'Team p.45', page: 45 },
              ].map((chip) => (
                <button
                  key={chip.page}
                  type="button"
                  onClick={() => jumpToPage(chip.page)}
                  className={cn(
                    'min-h-[38px] rounded-full px-4 font-mono-label text-[13px] transition-colors duration-150',
                    currentPage === chip.page
                      ? 'bg-espresso text-cream'
                      : 'bg-cream text-espresso hover:bg-coral/25',
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="mt-8">
              {readerUnavailable ? (
                <div className="rounded-[24px] bg-cream p-8">
                  <p className="font-display text-[26px] text-espresso">Page previews unavailable</p>
                  <p className="mt-2 max-w-[48ch] text-[15px] text-ink-2">
                    Download the PDF above or use the article-to-drive index below.
                  </p>
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div
                      className="flex h-[420px] items-center justify-center rounded-[24px] bg-cream font-mono-label text-[13px] text-ink-2"
                      aria-busy="true"
                    >
                      Loading 50-page flipbook reader
                    </div>
                  }
                >
                  <PageFlip
                    key={jumpKey}
                    pages={flipPages}
                    initialPage={currentPage - 1}
                    onSpreadChange={(s) => setCurrentPage(s === 0 ? 1 : Math.min(TOTAL_PAGES, s * 2))}
                    className="mx-auto max-w-[860px]"
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SCRAWL "Drop Calendar" style Article-to-Drive index */}
      <section id="article-drive-index" aria-labelledby="index-heading" className="w-full py-16 lg:py-24">
        <div className="spread grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-flex rounded-full bg-coral px-3.5 py-1 font-mono-label text-[13px] font-medium text-espresso">
              Drop index
            </span>
            <h2
              id="index-heading"
              className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-medium uppercase leading-[0.98] tracking-[-0.03em] text-espresso"
            >
              Article-to-drive index
            </h2>
            <p className="mt-2 max-w-[54ch] text-[15px] text-ink-2">
              Click any PDF page pill to jump the reader above, or open the matching story chapter.
            </p>

            <div className="mt-8 space-y-3">
              {epiphany.articleDriveIndex.map((row, idx) => {
                const targetPage = parseFirstPdfPage(row.pdfPages);
                const isActive = idx === activeRowIndex;
                return (
                  <div
                    key={`${row.pdfPages}-${row.title}`}
                    onMouseEnter={() => setActiveRowIndex(idx)}
                    onFocus={() => setActiveRowIndex(idx)}
                    className={cn(
                      'grid grid-cols-12 items-center gap-3 rounded-[22px] p-4 transition-colors duration-150',
                      isActive ? 'bg-espresso text-cream' : 'bg-oat text-espresso',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => jumpToPage(targetPage)}
                      className={cn(
                        'col-span-3 whitespace-nowrap rounded-full px-3 py-1.5 font-mono-label text-[13px] font-medium sm:col-span-2',
                        isActive ? 'bg-coral text-espresso' : 'bg-cream text-espresso',
                      )}
                    >
                      {row.pdfPages}
                    </button>
                    <span className="col-span-9 font-display text-[19px] leading-snug sm:col-span-5">
                      {row.title}
                    </span>
                    <span
                      className={cn(
                        'col-span-6 col-start-4 font-mono-label text-[13px] tabular-nums sm:col-span-3 sm:col-start-auto',
                        isActive ? 'text-cream/75' : 'text-ink-2',
                      )}
                    >
                      {row.date}
                    </span>
                    <Link
                      to={row.route}
                      className={cn(
                        'col-span-3 text-right text-[14px] font-medium underline underline-offset-[4px] sm:col-span-2',
                        isActive ? 'text-coral' : 'text-espresso',
                      )}
                    >
                      Open →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-[28px] bg-coral p-6 text-espresso lg:sticky lg:top-24">
              <p className="font-mono-label text-[13px]">Selected entry</p>
              {activeRow && (
                <div className="mt-4">
                  <span className="inline-flex rounded-full bg-espresso px-3 py-1 font-mono-label text-[13px] text-cream">
                    {activeRow.pdfPages}
                  </span>
                  <p className="mt-3 font-display text-[26px] leading-snug text-espresso">
                    {activeRow.title}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-espresso/90">
                    {activeRow.note}
                  </p>
                  <Link to={activeRow.route} className="btn-arch-dark mt-6 w-full">
                    Open chapter →
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Selected writings + Archive shelf */}
      <section aria-labelledby="archive-heading" className="w-full bg-oat py-16 lg:py-24">
        <div className="spread">
          <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] tracking-[-0.025em] text-espresso">
            Selected writings (p.8 to p.26)
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {epiphany.selectedArticles.map((art) => (
              <div
                key={`${art.pdfPage}-${art.title}`}
                className="flex flex-col justify-between rounded-[24px] bg-cream p-5"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => jumpToPage(art.pdfPage)}
                    className="rounded-full bg-oat px-3 py-1 font-mono-label text-[13px] text-brass-ink hover:bg-coral/25"
                  >
                    [p.{art.pdfPage}]
                  </button>
                  <h3 className="mt-3 font-display text-[20px] leading-snug text-espresso">
                    {art.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] text-ink-2">{art.author}</p>
                </div>
                <Link
                  to={art.route}
                  className="mt-4 inline-flex items-center text-[14px] font-medium text-espresso underline decoration-coral underline-offset-[5px]"
                >
                  Open route →
                </Link>
              </div>
            ))}
          </div>

          <h2 id="archive-heading" className="mt-16 font-display text-[28px] text-espresso">
            Archive shelf
          </h2>
          <p className="mt-2 max-w-[60ch] text-[15px] text-ink-2">{epiphany.archiveNote}</p>
          <div className="mt-6 space-y-3">
            {epiphany.archive.map((item) => (
              <div
                key={item.year}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-cream p-6"
              >
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-espresso px-3.5 py-1 font-mono-label text-[13px] text-cream">
                    {item.year}
                  </span>
                  <div>
                    <p className="font-display text-[22px] text-espresso">{item.title}</p>
                    <p className="text-[14px] text-ink-2">{item.note}</p>
                  </div>
                </div>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-arch-dark"
                >
                  Open source PDF →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
