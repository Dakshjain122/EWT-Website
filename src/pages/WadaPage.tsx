import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function WadaPage() {
  usePageMeta(
    'Wada chapter, verifying',
    'This chapter is unpublished while we check dates, school names, and consent.',
  );

  return (
    <div className="w-full bg-cream text-espresso">
      <div className="spread py-12 lg:py-20">
        <div className="max-w-3xl">
          <span className="stamp-tentative">Unpublished record</span>
          <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02] tracking-[-0.035em] text-espresso">
            We are verifying this chapter
          </h1>
          <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-ink-2">
            Older notes mention outreach in Wada, Palghar district. We have not confirmed the sources, dates, or written consent yet, so this page stays unpublished.
          </p>
        </div>

        <div className="mt-10 rounded-[32px] bg-oat p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-4">
            <span className="font-mono-label text-[13px] text-espresso">Route record · Mumbai to Wada</span>
            <span className="rounded-full border border-stamp-ink px-3 py-0.5 font-mono-label text-[13px] text-stamp-ink">
              Verification pending
            </span>
          </div>

          <svg
            viewBox="0 0 680 180"
            role="img"
            aria-label="Dashed route diagram from Kandivali East, Mumbai to Wada, Palghar, marked pending verification"
            className="mt-6 h-auto w-full rounded-[22px]"
          >
            <rect x="0" y="0" width="680" height="180" rx="22" fill="#F7EFE2" stroke="#D6CCBA" />
            <path
              d="M 110 120 C 240 120, 290 60, 400 60 C 470 60, 510 54, 570 54"
              fill="none"
              stroke="#1F0B08"
              strokeWidth="2"
              strokeDasharray="6 6"
              className="wada-route-line"
            />
            <circle cx="110" cy="120" r="9" fill="#1F0B08" />
            <circle cx="110" cy="120" r="3.5" fill="#F26B45" />
            <text x="110" y="150" textAnchor="middle" fill="#1F0B08" fontSize="13" fontFamily="Chivo Mono, monospace">
              TCET, Kandivali East
            </text>

            <circle cx="340" cy="79" r="5" fill="#EBE2D3" stroke="#5C4A43" strokeWidth="1.5" />
            <text x="340" y="106" textAnchor="middle" fill="#5C4A43" fontSize="13" fontFamily="Chivo Mono, monospace">
              NH 48 corridor
            </text>

            <circle cx="570" cy="54" r="9" fill="#F7EFE2" stroke="#1F0B08" strokeWidth="2" />
            <text x="570" y="84" textAnchor="middle" fill="#1F0B08" fontSize="13" fontFamily="Chivo Mono, monospace">
              Wada, Palghar
            </text>
            <text x="570" y="104" textAnchor="middle" fill="#B33429" fontSize="13" fontFamily="Chivo Mono, monospace">
              Unverified record
            </text>
          </svg>

          <p className="mt-6 rounded-[20px] border-l-4 border-coral bg-cream p-5 text-[15px] leading-relaxed text-ink-2">
            We will publish this chapter once we verify school names, dates, and written consent.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to="/stories" className="btn-arch">
            Read verified 2026-27 chapters
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] items-center text-[15px] font-medium text-espresso underline decoration-espresso/40 underline-offset-[5px] hover:decoration-coral"
          >
            Share a source →
          </Link>
        </div>
      </div>
    </div>
  );
}
