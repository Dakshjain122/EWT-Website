import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface SourceChipProps {
  source: string;
  note?: string;
  tone?: 'paper' | 'dark' | 'orange';
  label?: string;
  epiphanyPage?: number;
  className?: string;
}

function formatMarker(source: string, explicit?: string): string {
  if (explicit) return explicit.startsWith('[') ? explicit : `[${explicit}]`;
  const rangeMatch = source.match(/p\.(\d+(?:\s*-\s*\d+)?)/i);
  if (rangeMatch) return `[p.${rangeMatch[1].replace(/\s+/g, '')}]`;
  if (/instagram/i.test(source) || /^Ddu/i.test(source)) return '[IG]';
  if (/\.pdf$/i.test(source)) return '[PDF]';
  if (/tcet ewt/i.test(source)) return '[TCET]';
  if (/index\.md/i.test(source)) return '[IDX]';
  const short = source.length > 10 ? source.slice(0, 8).trim() : source;
  return `[${short}]`;
}

function detectPageNumber(source: string, explicit?: number): number | null {
  if (explicit && explicit >= 1 && explicit <= 50) return explicit;
  if (!/epiphany/i.test(source) && !/^p\.\d+/i.test(source)) return null;
  const match = source.match(/p\.(\d+)/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n >= 1 && n <= 50 ? n : null;
}

/**
 * Editorial marginalia citation trigger.
 * Renders inline as [p.xx], [IG], or [PDF] with dotted underline and >=44px touch area.
 * Opens a sharp footnote slip on desktop or a slim bottom drawer on mobile.
 */
export function SourceChip({
  source,
  note,
  tone = 'paper',
  label,
  epiphanyPage,
  className,
}: SourceChipProps) {
  const [open, setOpen] = useState(false);
  const slipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  const marker = formatMarker(source, label);
  const targetPage = detectPageNumber(source, epiphanyPage);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <span ref={wrapperRef} className={cn('relative inline align-baseline', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={open ? slipId : undefined}
        aria-label={`Inspect source: ${source}`}
        className={cn(
          'cite-mark',
          tone === 'dark' && 'cite-mark-dark',
          tone === 'orange' && 'cite-mark-orange',
        )}
      >
        {marker}
      </button>

      {open && (
        <>
          {/* Mobile slim bottom footnote drawer */}
          <span
            className="fixed inset-0 z-50 bg-ink/40 lg:hidden"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <span
            id={slipId}
            role="dialog"
            aria-label={`Footnote for ${source}`}
            className="overlay-scroll fixed inset-x-0 bottom-0 z-50 max-h-[60svh] overflow-y-auto rounded-t-[24px] border-t-2 border-coral bg-cream p-5 text-left text-[13px] leading-relaxed text-espresso lg:absolute lg:inset-x-auto lg:bottom-auto lg:left-0 lg:top-full lg:z-40 lg:mt-2 lg:w-72 lg:rounded-[20px] lg:border lg:border-rule-strong lg:p-4"
          >
            <span className="flex items-center justify-between gap-2 border-b border-rule pb-2">
              <span className="font-mono-label text-[13px] font-medium text-cloth">
                Footnote {marker}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close source note"
                className="inline-flex min-h-[32px] items-center px-2 font-mono-label text-[13px] text-ink-2 hover:text-ink"
              >
                Close
              </button>
            </span>
            <span className="mt-2.5 block font-medium text-ink">{source}</span>
            {note && <span className="mt-1.5 block text-ink-2">{note}</span>}
            {targetPage !== null && (
              <Link
                to={`/epiphany?page=${targetPage}`}
                onClick={() => setOpen(false)}
                className="mt-3 inline-block border-b border-cloth font-mono-label text-[13px] text-cloth hover:text-cloth-mid"
              >
                Open Epiphany p.{targetPage} →
              </Link>
            )}
          </span>
        </>
      )}
    </span>
  );
}
