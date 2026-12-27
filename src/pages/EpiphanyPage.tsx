import { useEffect, useMemo, useRef, useState } from 'react';
import '@fontsource/newsreader/400.css';
import '@fontsource/newsreader/500.css';
import '@fontsource/gochi-hand/400.css';
import { Link, useSearchParams } from 'react-router-dom';
import { useSnapshot } from '@/hooks/useSnapshot';
import { usePageMeta } from '@/hooks/usePageMeta';
import { EpiphanyAlbumScroll } from '@/components/EpiphanyAlbumScroll';
import { OkoroFieldRoll } from '@/components/OkoroFieldRoll';
import {
  BookCarousel3D,
  type Book,
  type ShelfJumpRequest,
} from '@/components/ui/cue-3d-book-carousel-reading-mode';
import { cn } from '@/lib/utils';

function pageUrl(template: string, pageNum: number): string {
  return template.replace('{nn}', String(pageNum).padStart(2, '0'));
}

function parseFirstPdfPage(spec: string, totalPages: number): number {
  const m = spec.match(/\d+/);
  if (!m) return 1;
  return Math.max(1, Math.min(totalPages, Number(m[0])));
}

function LaunchReelVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src="/videos/epiphany-launch.mp4"
      poster="/images/drive/poster-epiphany-launch.webp"
      muted
      loop
      playsInline
      controls
      preload="none"
      aria-label="Epiphany magazine presentation highlight clip"
      className="aspect-[9/14] max-h-[300px] w-full object-cover"
    />
  );
}

export default function EpiphanyPage() {
  const snapshot = useSnapshot();
  const { epiphany } = snapshot;
  const [searchParams] = useSearchParams();
  const queryPage = Number(searchParams.get('page') ?? '');

  const shelfBooks = useMemo<Book[]>(() => {
    const vol71 = epiphany.archive.find((a) => a.volume === '7.1');
    const vol72 = epiphany.archive.find((a) => a.volume === '7.2');

    const items: Book[] = [];

    if (vol71) {
      items.push({
        id: 'archive-1',
        volume: vol71.volume,
        title: vol71.title,
        year: vol71.year,
        theme: vol71.theme,
        note: vol71.note,
        badge: 'Archive · 2025-26',
        pages: vol71.pages,
        pagesTemplate: vol71.readerPages ?? '/epiphany/archive/7-1/page-{nn}.webp',
        pdfSizeMB: vol71.pdfSizeMB ?? null,
        pdfUrl: vol71.sourceUrl,
        color: '#2A231E',
        accentColor: '#DCB155',
        textColor: '#F7EFE2',
        spineW: 52,
        h: 468,
        rotZ: -2.4,
        img: vol71.coverImage ?? '/images/epiphany_7_1_cover.webp',
        insideImg: vol71.readerPages ? pageUrl(vol71.readerPages, 2) : '/epiphany/archive/7-1/page-02.webp',
        insideEyebrow: `Archive Issue · ${vol71.year}`,
        chapters: [
          { label: 'TOC p.2', page: 2 },
          { label: 'Editorial p.4', page: 4 },
          { label: 'Midway p.28', page: 28 },
          { label: 'End p.57', page: vol71.pages ?? 57 },
        ],
      });
    }

    items.push({
      id: 'current',
      volume: epiphany.volume,
      title: `Epiphany Vol. ${epiphany.volume}`,
      year: epiphany.academicYear,
      theme: epiphany.theme,
      note: 'Latest 50-page printed edition featuring weekend schools, Karnival, Pen & Pixel, and 16 core leaders.',
      badge: `Current Issue · ${epiphany.academicYear}`,
      pages: epiphany.pages,
      pagesTemplate: '/epiphany/pages/page-{nn}.webp',
      pdfSizeMB: epiphany.pdfSizeMB,
      pdfUrl: `/${epiphany.pdfFilename}`,
      editor: epiphany.author,
      color: '#556852',
      accentColor: '#DCB155',
      textColor: '#F7EFE2',
      spineW: 48,
      h: 482,
      isMain: true,
      img: epiphany.coverImage,
      insideImg: '/epiphany/pages/page-02.webp',
      insideEyebrow: `Current Issue · ${epiphany.academicYear}`,
      chapters: [
        { label: 'TOC p.2', page: 2 },
        { label: 'About p.3', page: 3 },
        { label: 'President p.28', page: 28 },
        { label: 'Karnival p.31', page: 31 },
        { label: 'Orientation p.34', page: 34 },
        { label: 'Rakhi p.37', page: 37 },
        { label: 'Bhajan p.41', page: 41 },
        { label: 'Team p.45', page: 45 },
      ],
    });

    if (vol72) {
      items.push({
        id: 'archive-0',
        volume: vol72.volume,
        title: vol72.title,
        year: vol72.year,
        theme: vol72.theme,
        note: vol72.note,
        badge: 'Archive · 2025-26',
        pages: vol72.pages,
        pagesTemplate: vol72.readerPages ?? '/epiphany/archive/7-2/page-{nn}.webp',
        pdfSizeMB: vol72.pdfSizeMB ?? null,
        pdfUrl: vol72.sourceUrl,
        color: '#151920',
        accentColor: '#F26B45',
        textColor: '#F7EFE2',
        spineW: 38,
        h: 454,
        rotZ: 2.0,
        img: vol72.coverImage ?? '/images/epiphany_7_2_cover.webp',
        insideImg: vol72.readerPages ? pageUrl(vol72.readerPages, 2) : '/epiphany/archive/7-2/page-02.webp',
        insideEyebrow: `Archive Issue · ${vol72.year}`,
        chapters: [
          { label: 'TOC p.2', page: 2 },
          { label: 'Midway p.16', page: 16 },
          { label: 'End p.33', page: vol72.pages ?? 33 },
        ],
      });
    }

    return items;
  }, [epiphany]);

  const externalArchive = useMemo(
    () => epiphany.archive.filter((item) => !item.readerPages || !item.readerPageCount),
    [epiphany.archive],
  );

  const [jumpRequest, setJumpRequest] = useState<ShelfJumpRequest | null>(null);
  const [activeRowIndex, setActiveRowIndex] = useState(0);

  usePageMeta(
    'Epiphany Vol. 8.1',
    'Education Today, Empowerment Tomorrow. An interactive 3D Epiphany bookshelf where you open and read Vol. 7.1, 7.2, and 8.1 page by page, EWT Frames 35mm strip, and downloadable web PDFs.',
  );

  useEffect(() => {
    if (Number.isFinite(queryPage) && queryPage >= 1 && queryPage <= epiphany.pages) {
      setJumpRequest({ key: Date.now(), bookId: 'current', page: queryPage });
      const shelfEl = document.getElementById('epiphany-shelf');
      if (shelfEl) {
        window.setTimeout(() => {
          shelfEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    }
  }, [queryPage, epiphany.pages]);

  function jumpToPage(pageNum: number, bookId = 'current') {
    const safe = Math.max(1, pageNum);
    setJumpRequest({ key: Date.now() + Math.random(), bookId, page: safe });
    const shelfEl = document.getElementById('epiphany-shelf');
    if (shelfEl) shelfEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const activeRow = epiphany.articleDriveIndex[activeRowIndex] ?? epiphany.articleDriveIndex[0];
  const mainIndex = shelfBooks.findIndex((b) => b.isMain);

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

      {/* 3. Interactive 3D Epiphany Bookshelf & integrated full-issue spread reader */}
      <BookCarousel3D
        books={shelfBooks}
        initialIndex={mainIndex !== -1 ? mainIndex : 0}
        jumpRequest={jumpRequest}
        archiveFooter={
          <div className="space-y-4">
            <div className="grid items-center gap-5 rounded-[24px] border border-espresso/12 bg-cream p-5 sm:grid-cols-12 sm:p-6">
              <div className="overflow-hidden rounded-[18px] bg-[#141414] sm:col-span-4 lg:col-span-3">
                <LaunchReelVideo />
              </div>
              <div className="sm:col-span-8 lg:col-span-9">
                <span className="inline-flex items-center rounded-full bg-coral px-3 py-1 font-mono-label text-[12px] font-medium text-espresso">
                  Launch Reel · From Drive
                </span>
                <h3 className="mt-3 font-album text-[26px] font-medium leading-tight text-espresso">
                  Epiphany magazine presentation
                </h3>
                <p className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-ink-2">
                  A short clip from our campus stage presentation introducing the printed student issue. Use the 3D bookshelf above to open and flip through all three editions page by page.
                </p>
              </div>
            </div>

            {externalArchive.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-espresso/12 bg-[#F5EDE0] px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-espresso px-3 py-1 font-mono-label text-[12px] text-cream">
                    Earlier Archive
                  </span>
                  <p className="text-[14px] text-ink-2">
                    Looking for <strong className="font-medium text-espresso">{externalArchive[0].title}</strong>? {externalArchive[0].note}
                  </p>
                </div>
                <a
                  href={externalArchive[0].sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-press inline-flex min-h-[38px] items-center rounded-full border border-espresso/20 bg-cream px-4 font-mono-label text-[12px] font-medium text-espresso hover:bg-espresso hover:text-cream"
                >
                  Open 2021 PDF on TCET →
                </a>
              </div>
            )}
          </div>
        }
      />

      {/* 4. Article-to-drive index (jumps straight into the open 3D book on the shelf above) */}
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
              Click any PDF page pill to pull Vol. 8.1 off the shelf and turn straight to that spread, or open the matching story chapter.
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
                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToPage(parseFirstPdfPage(activeRow.pdfPages, epiphany.pages))}
                      className="btn-arch-dark w-full"
                    >
                      Open in 3D book →
                    </button>
                    <Link
                      to={activeRow.route}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-espresso/25 px-4 font-mono-label text-[12px] font-medium text-espresso hover:bg-espresso/10"
                    >
                      Open story chapter
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Selected writings */}
      <section aria-labelledby="writings-heading" className="w-full bg-oat py-16 lg:py-24">
        <div className="spread">
          <h2 id="writings-heading" className="font-display text-[clamp(1.85rem,3vw,2.5rem)] tracking-[-0.025em] text-espresso">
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
        </div>
      </section>
    </div>
  );
}
