import { cn } from '@/lib/utils';

interface BookLogoProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Official TCET-EWT Extension Work Team logo (extracted from Epiphany Vol. 8.1 p.1).
 * On dark surfaces (`inverted`), mounts cleanly on a warm cream plate so official colors remain unaltered.
 */
export function BookLogo({ className, inverted = false }: BookLogoProps) {
  const img = (
    <img
      src="/images/brand/ewt-logo.png"
      alt=""
      aria-hidden="true"
      width={168}
      height={78}
      decoding="async"
      className={cn('h-10 w-auto shrink-0 object-contain', className)}
    />
  );

  if (inverted) {
    return (
      <span className="inline-flex items-center rounded-xl bg-cream px-2 py-1">
        {img}
      </span>
    );
  }
  return img;
}

interface BrandLockupProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
  className?: string;
}

const LOCKUP_SIZES = {
  sm: {
    tcet: 'h-9 sm:h-11',
    ewt: 'h-8 sm:h-10',
    divider: 'h-7 sm:h-9',
    gap: 'gap-2.5 sm:gap-3',
  },
  md: {
    tcet: 'h-12',
    ewt: 'h-11',
    divider: 'h-10',
    gap: 'gap-3',
  },
  lg: {
    tcet: 'h-14 sm:h-16',
    ewt: 'h-12 sm:h-14',
    divider: 'h-11 sm:h-12',
    gap: 'gap-3.5 sm:gap-4',
  },
} as const;

/**
 * Dual official lockup pairing the TCET shield crest with the TCET-EWT Extension Work Team logo.
 */
export function BrandLockup({ size = 'sm', inverted = false, className }: BrandLockupProps) {
  const s = LOCKUP_SIZES[size];
  const content = (
    <span className={cn('inline-flex shrink-0 items-center', s.gap, className)}>
      <img
        src="/images/brand/tcet-logo.png"
        alt=""
        aria-hidden="true"
        width={167}
        height={192}
        decoding="async"
        className={cn('w-auto shrink-0 object-contain', s.tcet)}
      />
      <span
        aria-hidden="true"
        className={cn('w-px shrink-0 bg-rule-strong', s.divider)}
      />
      <img
        src="/images/brand/ewt-logo.png"
        alt=""
        aria-hidden="true"
        width={168}
        height={78}
        decoding="async"
        className={cn('w-auto shrink-0 object-contain', s.ewt)}
      />
    </span>
  );

  if (inverted) {
    return (
      <span className="inline-flex items-center rounded-2xl bg-cream px-3 py-1.5">
        {content}
      </span>
    );
  }
  return content;
}
