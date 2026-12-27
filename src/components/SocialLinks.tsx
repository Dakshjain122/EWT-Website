import { cn } from '@/lib/utils';

export function GmailIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
      fill="none"
    >
      <path
        d="M3.5 18.5h2.75v-7.4L12 15.35l5.75-4.25v7.4h2.75V7.1c0-1.4-1.57-2.2-2.7-1.36L12 10.05 6.2 5.74C5.07 4.9 3.5 5.7 3.5 7.1v11.4Z"
        fill="#EA4335"
      />
      <path
        d="M3.5 18.5h2.75v-7.4L3.5 9.06V18.5Z"
        fill="#4285F4"
      />
      <path
        d="M17.75 18.5h2.75V9.06l-2.75 2.04v7.4Z"
        fill="#34A853"
      />
      <path
        d="M17.75 11.1 20.5 9.06V7.1c0-1.4-1.57-2.2-2.7-1.36L12 10.05v5.3l5.75-4.25Z"
        fill="#FBBC05"
      />
      <path
        d="M6.25 11.1 12 15.35v-5.3L6.2 5.74C5.07 4.9 3.5 5.7 3.5 7.1v1.96l2.75 2.04Z"
        fill="#C5221F"
      />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
      fill="none"
    >
      <rect
        x="2.75"
        y="2.75"
        width="18.5"
        height="18.5"
        rx="5.25"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.25" cy="6.75" r="1.25" fill="currentColor" />
    </svg>
  );
}

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
      fill="none"
    >
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
      <path
        d="M7.65 9.8H5.4v7.9h2.25V9.8ZM6.52 6.2a1.32 1.32 0 1 0 0 2.64 1.32 1.32 0 0 0 0-2.64ZM18.6 13.05c0-2.32-1.24-3.4-2.9-3.4a2.47 2.47 0 0 0-2.25 1.24V9.8H11.2c.03.65 0 7.9 0 7.9h2.25v-4.41c0-.24.02-.48.09-.65a1.25 1.25 0 0 1 1.18-.84c.83 0 1.16.63 1.16 1.56v4.34H18.6v-4.65Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export interface SocialLinksProps {
  email: string;
  instagram: string;
  instagramUrl: string;
  linkedin?: string;
  linkedinUrl?: string;
  variant?: 'footer' | 'coral' | 'compact';
  className?: string;
}

const DEFAULT_LINKEDIN_HANDLE = 'in/tcet-ewt-a5b5923b7';
const DEFAULT_LINKEDIN_URL = 'https://www.linkedin.com/in/tcet-ewt-a5b5923b7/';

export function SocialLinks({
  email,
  instagram,
  instagramUrl,
  linkedin,
  linkedinUrl,
  variant = 'footer',
  className,
}: SocialLinksProps) {
  const safeLinkedInUrl = linkedinUrl?.trim() || DEFAULT_LINKEDIN_URL;
  const safeLinkedInLabel = linkedin?.trim() || DEFAULT_LINKEDIN_HANDLE;

  const pillClass =
    variant === 'coral'
      ? 'inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-espresso/15 bg-cream px-4 py-2 font-mono-label text-[13px] font-medium text-espresso transition-[background-color,transform] duration-150 hover:bg-[#FFFBF4] active:scale-[0.98]'
      : variant === 'compact'
        ? 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-rule bg-cream px-4 py-2 font-mono-label text-[13px] font-medium text-espresso transition-[background-color,border-color,transform] duration-150 hover:border-espresso/40 hover:bg-[#FFFBF4] active:scale-[0.98]'
        : 'inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-rule/80 bg-oat px-4 py-2 font-mono-label text-[13px] text-espresso transition-[background-color,border-color,transform] duration-150 hover:border-coral hover:bg-coral/20 active:scale-[0.98]';

  const isFooter = variant === 'footer';

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      <a
        href={`mailto:${email}`}
        aria-label={`Email TCET-EWT via Gmail at ${email}`}
        className={pillClass}
      >
        <GmailIcon className="h-[18px] w-[18px]" />
        <span>{isFooter ? 'Gmail' : email}</span>
      </a>
      <a
        href={instagramUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`TCET-EWT on Instagram (${instagram})`}
        className={pillClass}
      >
        <InstagramIcon className="h-[18px] w-[18px] text-[#E1306C]" />
        <span>{isFooter ? 'Instagram' : instagram}</span>
      </a>
      <a
        href={safeLinkedInUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={`TCET-EWT on LinkedIn (${safeLinkedInLabel})`}
        className={pillClass}
      >
        <LinkedInIcon className="h-[18px] w-[18px]" />
        <span>{isFooter ? 'LinkedIn' : safeLinkedInLabel}</span>
      </a>
    </div>
  );
}
