import { SourceChip } from '@/components/SourceChip';
import { cn } from '@/lib/utils';

interface ConsentGatePlateProps {
  title: string;
  source: string;
  reason?: string;
  className?: string;
}

export function ConsentGatePlate({
  title,
  source,
  reason = 'We keep school-visit photos of children off public galleries until we have written consent.',
  className,
}: ConsentGatePlateProps) {
  return (
    <div
      className={cn(
        'flex min-h-[220px] flex-col justify-between border border-rule-strong bg-newsprint p-6',
        className,
      )}
      role="region"
      aria-label={`Consent gate notice for ${title}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="stamp-tentative">Consent pending</span>
        <SourceChip source={source} note="Held under EWT's child-consent policy." />
      </div>

      <div className="mt-8">
        <p className="font-display text-[24px] leading-snug text-ink">{title}</p>
        <p className="mt-2 max-w-[54ch] text-[15px] leading-relaxed text-ink-2">{reason}</p>
      </div>
    </div>
  );
}
