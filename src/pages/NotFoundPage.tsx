import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function NotFoundPage() {
  usePageMeta(
    'Page not found, 404',
    'This page is blank. Go back to the cover or join the next Saturday drive.',
  );

  return (
    <section className="relative flex min-h-[68svh] w-full items-center overflow-hidden bg-cream text-espresso">
      <div className="spread relative py-20 text-center">
        {/* Playful geometric shapes echoing the Burrow landing hero */}
        <span
          aria-hidden="true"
          className="pointer-events-none mx-auto mb-6 flex items-center justify-center gap-3"
        >
          <span className="h-10 w-10 rounded-t-full bg-coral" />
          <span className="h-8 w-8 rotate-12 rounded-[8px] bg-mustard" />
          <span className="h-9 w-9 rounded-full bg-sky-chip" />
          <span className="h-7 w-12 rounded-full bg-sage-chip" />
        </span>

        <p className="inline-flex items-center rounded-full bg-oat px-4 py-1 font-mono-label text-[13px] text-espresso">
          404 · Missing page
        </p>
        <h1 className="mx-auto mt-5 max-w-[16ch] font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.98] tracking-[-0.035em] text-espresso">
          This page has not been written yet.
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-[18px] leading-relaxed text-ink-2">
          Start from the cover, or put your name on the next Saturday sheet.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link to="/join" className="btn-arch">
            Join in 5 fields
          </Link>
          <Link to="/" className="btn-arch-inv">
            Return to cover
          </Link>
        </div>
      </div>
    </section>
  );
}
