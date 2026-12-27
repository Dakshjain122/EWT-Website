import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { EpiphanyAlbumScroll } from '@/components/EpiphanyAlbumScroll';
import { OkoroFieldRoll } from '@/components/OkoroFieldRoll';
import { cn } from '@/lib/utils';

const PageFlip = lazy(() => import('@/components/kokonutui/page-flip'));

interface Issue {
  key: string;
  label: string;
  title: string;
  totalPages: number;
  pagesTemplate: string;
  pdfUrl: string;
  pdfSizeMB: number | null;
  coverImage?: string;
}

function pageUrl(template: string, pageNum: number): string {
  return template.replace('{nn}', String(pageNum).padStart(2, '0'));
}

function parseFirstPdfPage(spec: string, totalPages: number): number {
  const m = spec.match(/\d+/);
  if (!m) return 1;
  return Math.max(1, Math.min(totalPages, Number(m[0])));
}

export default function EpiphanyPage() {
  const snapshot = useSnapshot();
  const { epiphany } = snapshot;
  const [searchParams] = useSearchParams();
  const queryPage = Number(searchParams.get('page') ?? '');
  const initialNum =
    Number.isFinite(queryPage) && queryPage >= 1 && queryPage <= epiphany.pages ? queryPage : 1;

  const issues = useMemo<Issue[]>(
    () => [
      {
        key: 'current',
        label: `Vol. ${epiphany.volume}`,
        title: `Epiphany Vol. ${epiphany.volume}`,
        totalPages: epiphany.pages,
        pagesTemplate: '/epiphany/pages/page-{nn}.webp',
        pdfUrl: `/${epiphany.pdfFilename}`,
        pdfSizeMB: epiphany.pdfSizeMB,
        coverImage: epiphany.coverImage,
      },
      ...epiphany.archive
        .map((item, idx) => ({
          key: `archive-${idx}`,
          label: item.volume ? `Vol. ${item.volume}` : item.year,
          title: item.title,
          totalPages: item.readerPageCount ?? 0,
          pagesTemplate: item.readerPages ?? '',
          pdfUrl: item.sourceUrl,
          pdfSizeMB: item.pdfSizeMB ?? null,
        }))
        .filter((issue) => issue.totalPages > 0 && issue.pagesTemplate),
    ],
    [epiphany],
  );

  const [issueKey, setIssueKey] = useState('current');
  const activeIssue = issues.find((i) => i.key === issueKey) ?? issues[0];
  const totalPages = activeIssue.totalPages;

  const [currentPage, setCurrentPage] = useState(initialNum);
  const [jumpKey, setJumpKey] = useState(0);
  const [readerUnavailable, setReaderUnavailable] = useState(false);
  const [activeRowIndex, setActiveRowIndex] = useState(0);

  usePageMeta(
    'Epiphany Vol. 8.1',
    'Education Today, Empowerment Tomorrow. A Keepsake photo album scroll, EWT Frames 35mm strip, 50-page flipbook reader, and downloadable web PDF.',
  );

  useEffect(() => {
    if (Number.isFinite(queryPage) && queryPage >= 1 && queryPage <= epiphany.pages) {
      setIssueKey('current');
      setCurrentPage(queryPage);
      setJumpKey((k) => k + 1);
    }
  }, [queryPage, epiphany.pages]);

  const flipPages = useMemo(
    () =>
      Array.from({ length: totalPages }, (_, idx) => {
        const num = idx + 1;
        return (
          <div
            key={`${activeIssue.key}-page-${num}`}
            className="relative flex size-full items-center justify-center overflow-hidden bg-cream"
          >
            <img
              src={pageUrl(activeIssue.pagesTemplate, num)}
              alt={`${activeIssue.title} page ${num} of ${totalPages}`}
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
    [activeIssue, totalPages],
  );

  function jumpToPage(pageNum: number, nextIssueKey = 'current') {
    const issue = issues.find((i) => i.key === nextIssueKey) ?? activeIssue;
    const safe = Math.max(1, Math.min(issue.totalPages, pageNum));
    setIssueKey(issue.key);
    setCurrentPage(safe);
    setReaderUnavailable(false);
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
          const next = Math.min(totalPages, p + 1);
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
  }, [totalPages]);

  const activeRow = epiphany.articleDriveIndex[activeRowIndex] ?? epiphany.articleDriveIndex[0];

  return (
    <div className="overflow-x-clip bg-[#F8F5F1] text-espresso">
      {/* 1. Keepsake-inspired horizontal photo album scroll showcasing Epiphany Vol. 8.1 */}
      <EpiphanyAlbumScroll
        volume={epiphany.volume}
        pages={epiphany.pages}
        pdfFilename={epiphany.pdfFilename}
        pdfSizeMB={epiphany.pdfSizeMB}
        editor={epiphany.author}
        onJumpToPage={(pageNum) => jumpToPage(pageNum, 'current')}
      />

      {/* 2. Okoro Studio inspired 35mm waving filmstrip gallery for the remaining field photographs */}
      <OkoroFieldRoll onJumpToPage={(pageNum) => jumpToPage(pageNum, 'current')} />

      {/* 3. Studio flipbook spread */}
      <section
        id="epiphany-flip-reader"
        aria-labelledby="reader-heading"
        className="w-full border-y border-[#E2DBD0] bg-[#F8F5F1] py-14 lg:py-20"
      >
        <div className="spread">
          <div className="rounded-[26px] border border-[#E2DBD0] bg-white p-4 shadow-[0_14px_40px_rgba(31,20,14,0.06)] sm:rounded-[34px] sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E6DFD5] pb-5 sm:flex-row sm:items-end">
              <div>
                <h2 id="reader-heading" className="font-album text-[32px] font-normal leading-tight tracking-[-0.02em] text-[#1A1816]">
                  In-site flipbook reader
                </h2>
                <p className="mt-1 font-mono-label text-[13px] text-ink-2">
                  {activeIssue.title} · {totalPages} pages · ArrowLeft / ArrowRight or drag a page corner
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => jumpToPage(currentPage - 1, activeIssue.key)}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-cream px-5 font-mono-label text-[13px] text-espresso disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="min-w-[88px] text-center font-mono-label text-[13px] text-espresso tabular-nums">
                  p.{currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => jumpToPage(currentPage + 1, activeIssue.key)}
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-cream px-5 font-mono-label text-[13px] text-espresso disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {issues.map((issue) => (
                <button
                  key={issue.key}
                  type="button"
                  onClick={() => jumpToPage(1, issue.key)}
                  className={cn(
                    'min-h-[38px] rounded-full px-4 font-mono-label text-[13px] transition-colors duration-150',
                    issue.key === activeIssue.key
                      ? 'bg-espresso text-cream'
                      : 'bg-cream text-espresso hover:bg-coral/25',
                  )}
                >
                  {issue.label}{issue.key === 'current' ? ' · current' : ''}
                </button>
              ))}
              <a
                href={activeIssue.pdfUrl}
                download={!activeIssue.pdfUrl.startsWith('http')}
                target={activeIssue.pdfUrl.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="btn-press inline-flex min-h-[38px] items-center rounded-full bg-coral px-4 font-mono-label text-[13px] text-espresso hover:bg-coral/70"
              >
                {activeIssue.pdfSizeMB
                  ? `PDF (${activeIssue.pdfSizeMB} MB) ↓`
                  : 'Open PDF →'}
              </a>
            </div>

            {activeIssue.key === 'current' && (
              <div className="mt-3 flex flex-wrap gap-2">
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
            )}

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
                      Loading {totalPages}-page flipbook reader
                    </div>
                  }
                >
                  <PageFlip
                    key={jumpKey}
                    pages={flipPages}
                    initialPage={currentPage - 1}
                    onSpreadChange={(s) => setCurrentPage(s === 0 ? 1 : Math.min(totalPages, s * 2))}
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
                const targetPage = parseFirstPdfPage(row.pdfPages, epiphany.pages);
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
                        'col-span-3 inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-full px-3 font-mono-label text-[13px] font-medium sm:col-span-2',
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
            {epiphany.archive.map((item, idx) => {
              const issueKey = `archive-${idx}`;
              const readable = Boolean(item.readerPages && item.readerPageCount);
              const external = item.sourceUrl.startsWith('http');
              return (
                <div
                  key={`${item.year}-${item.title}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-cream p-6"
                >
                  <div className="flex items-center gap-4">
                    {item.coverImage && (
                      <img
                        src={item.coverImage}
                        alt={`${item.title} cover`}
                        width={90}
                        height={127}
                        loading="lazy"
                        className="w-[72px] shrink-0 rounded-[6px] object-cover shadow-sm sm:w-[90px]"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-espresso px-3.5 py-1 font-mono-label text-[13px] text-cream">
                          {item.volume ? `Vol. ${item.volume} · ` : ''}{item.year}
                        </span>
                        {item.pages && (
                          <span className="font-mono-label text-[13px] text-ink-2">
                            {item.pages} pages{item.pdfSizeMB ? ` · ${item.pdfSizeMB} MB` : ''}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 font-display text-[22px] text-espresso">{item.title}</p>
                      <p className="text-[14px] text-ink-2">{item.note}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {readable && (
                      <button
                        type="button"
                        onClick={() => jumpToPage(1, issueKey)}
                        className="btn-arch-dark"
                      >
                        Read in flipbook →
                      </button>
                    )}
                    <a
                      href={item.sourceUrl}
                      download={!external}
                      target={external ? '_blank' : undefined}
                      rel="noreferrer"
                      className={
                        readable
                          ? 'btn-press inline-flex min-h-[52px] items-center rounded-[10px_10px_26px_26px] bg-oat px-6 text-[15px] font-medium text-espresso transition-colors duration-150 hover:bg-coral/40'
                          : 'btn-arch-dark'
                      }
                    >
                      {external
                        ? 'Open source PDF →'
                        : `Download PDF${item.pdfSizeMB ? ` (${item.pdfSizeMB} MB)` : ''} →`}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
