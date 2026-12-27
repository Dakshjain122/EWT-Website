import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { PersonaKey } from '@/types/snapshot';
import { safeGetStorage, safeSetStorage, cn } from '@/lib/utils';

const PERSONA_STORAGE_KEY = 'ewt_selected_persona_v1';

interface PersonaOption {
  index: string;
  key: PersonaKey;
  title: string;
  description: string;
  destination: string;
  destinationLabel: string;
}

const PERSONA_OPTIONS: PersonaOption[] = [
  {
    index: '01',
    key: 'student',
    title: 'Student',
    description: 'Join in five fields and get the next orientation date and room',
    destination: '/join',
    destinationLabel: 'Go to Join',
  },
  {
    index: '02',
    key: 'volunteer',
    title: 'One-Saturday volunteer',
    description: 'Pick one dated drive, RSVP in three fields, and export a calendar file',
    destination: '/calendar',
    destinationLabel: 'Open calendar',
  },
  {
    index: '03',
    key: 'reader',
    title: 'Reader / partner',
    description: 'Flip through all 50 pages of Epiphany Vol. 8.1 or download the PDF',
    destination: '/epiphany',
    destinationLabel: 'Read Vol. 8.1',
  },
  {
    index: '04',
    key: 'partner',
    title: 'Curious visitor',
    description: 'Walk through 10 dated chapters, named core leads, and the stamp book',
    destination: '/stories',
    destinationLabel: 'Browse stories',
  },
];

function isValidPersona(value: string | null): value is PersonaKey {
  return value === 'student' || value === 'volunteer' || value === 'reader' || value === 'partner';
}

/**
 * 4-row horizontal ruled audience directory (cols 1-12).
 * Entire row is a single real <a href="?path=..."> anchor so JS-off works natively.
 */
export function PersonaRouter() {
  const [searchParams] = useSearchParams();
  const queryPath = searchParams.get('path');
  const storedPath = safeGetStorage(PERSONA_STORAGE_KEY);
  const activePersona: PersonaKey | null = isValidPersona(queryPath)
    ? queryPath
    : isValidPersona(storedPath)
      ? storedPath
      : null;

  useEffect(() => {
    if (isValidPersona(queryPath)) {
      safeSetStorage(PERSONA_STORAGE_KEY, queryPath);
    }
  }, [queryPath]);

  return (
    <section
      id="persona-router"
      aria-labelledby="persona-heading"
      className="w-full bg-paper text-ink"
    >
      <div className="spread py-14 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2
            id="persona-heading"
            className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08] tracking-[-0.025em] text-ink"
          >
            Choose your Saturday
          </h2>
          <p className="font-mono-label text-[13px] text-ink-2">
            Four entries into Vol. 2026-27
          </p>
        </div>

        <div className="mt-8 border-t border-ink">
          {PERSONA_OPTIONS.map((option) => {
            const selected = activePersona === option.key;
            return (
              <a
                key={option.key}
                href={`${option.destination}?path=${option.key}`}
                onClick={() => safeSetStorage(PERSONA_STORAGE_KEY, option.key)}
                className={cn(
                  'row-tint group grid min-h-[96px] grid-cols-12 items-center gap-x-4 gap-y-2 border-b border-ink border-l-2 border-l-transparent px-3 py-6 transition-[background-color,border-color] duration-150 hover:border-l-brass lg:gap-x-6 lg:px-4',
                  selected && 'border-l-brass bg-newsprint',
                )}
              >
                <span className="col-span-2 font-mono-label text-[13px] text-ink-2 transition-colors duration-150 group-hover:text-brass-ink lg:col-span-1">
                  {option.index}
                </span>
                <span className="col-span-10 font-display text-[26px] leading-[1.12] tracking-[-0.02em] text-ink group-hover:text-cloth lg:col-span-4 lg:text-[30px]">
                  {option.title}
                </span>
                <span className="col-span-10 col-start-3 text-[15px] leading-snug text-ink-2 lg:col-span-5 lg:col-start-auto">
                  {option.description}
                </span>
                <span className="col-span-10 col-start-3 text-[15px] font-medium text-cloth underline decoration-cloth/45 underline-offset-[5px] transition-colors duration-150 group-hover:decoration-cloth lg:col-span-2 lg:col-start-auto lg:text-right">
                  {option.destinationLabel} →
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
