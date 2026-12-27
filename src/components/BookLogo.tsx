import { cn } from '@/lib/utils';

interface BookLogoProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Solid flat terracotta arch mark matching the warm friendly campus chapter identity.
 */
export function BookLogo({ className, inverted = false }: BookLogoProps) {
  const fill = inverted ? '#F7EFE2' : '#F26B45';
  return (
    <svg
      width="24"
      height="28"
      viewBox="0 0 24 28"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12V28H0V12Z" fill={fill} />
    </svg>
  );
}
