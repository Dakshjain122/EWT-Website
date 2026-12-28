import { Link } from 'react-router-dom';

export function BlankLastPage() {
  return (
    <section
      aria-label="Join callout"
      className="relative z-10 w-full bg-cream py-16 text-espresso lg:py-24"
    >
      <div className="spread">
        <div className="relative overflow-hidden rounded-[48px] bg-coral px-6 py-14 text-center sm:px-12 lg:py-20">
          <span
            aria-hidden="true"
            className="mx-auto mb-5 block h-8 w-7 rounded-t-full bg-espresso"
          />
          <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.04] tracking-[-0.03em] text-espresso">
            Give one Saturday.
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-[16px] leading-relaxed text-espresso/90">
            Vol. 2026-27 is still open. Five fields put your name on the next Saturday list.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/join" className="btn-arch-dark">
              Join in 5 fields
            </Link>
            <Link
              to="/epiphany"
              className="inline-flex min-h-[52px] items-center justify-center rounded-[10px_10px_26px_26px] bg-cream px-6 text-[15px] font-medium text-espresso transition-colors duration-150 hover:bg-oat"
            >
              Read Epiphany 8.1
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
