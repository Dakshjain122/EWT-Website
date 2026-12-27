import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { GmailIcon, InstagramIcon, LinkedInIcon } from '@/components/SocialLinks';
import { cn } from '@/lib/utils';

export interface FlipLinkProps {
  children: string;
  href: string;
  index?: string;
  icon?: ReactNode;
  sublabel?: string;
  external?: boolean;
  ariaLabel?: string;
  className?: string;
  tone?: 'dark' | 'light';
}

export function FlipLink({
  children,
  href,
  index,
  icon,
  sublabel,
  external = false,
  ariaLabel,
  className,
  tone = 'dark',
}: FlipLinkProps) {
  const letters = children.split('');
  const primaryText = tone === 'dark' ? 'text-cream' : 'text-espresso';
  const revealText = tone === 'dark' ? 'text-coral' : 'text-brass-ink';
  const subText =
    tone === 'dark'
      ? 'text-cream/65 group-hover:text-cream'
      : 'text-ink-2 group-hover:text-espresso';
  const borderTone = tone === 'dark' ? 'border-cream/12' : 'border-rule';
  const badgeTone =
    tone === 'dark'
      ? 'border-cream/18 bg-cream/6 group-hover:border-coral/60 group-hover:bg-coral/12'
      : 'border-rule bg-oat/70 group-hover:border-espresso/40 group-hover:bg-oat';

  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      aria-label={ariaLabel ?? (sublabel ? `${children}: ${sublabel}` : children)}
      className={cn(
        'group grid w-full grid-cols-[1fr_auto] items-center gap-4 border-b py-5 transition-colors duration-200 first:border-t sm:py-7 lg:py-8',
        borderTone,
        'focus-visible:outline-2 focus-visible:outline-offset-4',
        tone === 'dark' ? 'focus-visible:outline-coral' : 'focus-visible:outline-espresso',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-4 sm:gap-6">
        {index && (
          <span
            aria-hidden="true"
            className={cn(
              'hidden w-7 shrink-0 font-mono-label text-[13px] tabular-nums transition-colors duration-200 sm:inline-block',
              tone === 'dark'
                ? 'text-cream/40 group-hover:text-coral'
                : 'text-ink-2/60 group-hover:text-brass-ink',
            )}
          >
            {index}
          </span>
        )}

        {icon && (
          <span
            aria-hidden="true"
            className={cn(
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 sm:h-12 sm:w-12',
              badgeTone,
            )}
          >
            {icon}
          </span>
        )}

        <span className="min-w-0">
          <span
            className="font-kf relative block overflow-hidden whitespace-nowrap py-[0.12em] text-[clamp(1.6rem,4.4vw,3.6rem)] leading-[1.04]"
            style={{ lineHeight: 1.04 }}
          >
            <span className="flex items-center" aria-hidden="true">
              {letters.map((letter, i) => (
                <span
                  key={`top-${i}`}
                  className={cn(
                    'inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:-translate-y-[125%] group-focus-visible:-translate-y-[125%]',
                    primaryText,
                  )}
                  style={{ transitionDelay: `${i * 25}ms` }}
                >
                  {letter === ' ' ? '\u00A0' : letter}
                </span>
              ))}
            </span>
            <span className="absolute inset-0 flex items-center" aria-hidden="true">
              {letters.map((letter, i) => (
                <span
                  key={`bot-${i}`}
                  className={cn(
                    'inline-block translate-y-[125%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:translate-y-0 group-focus-visible:translate-y-0',
                    revealText,
                  )}
                  style={{ transitionDelay: `${i * 25}ms` }}
                >
                  {letter === ' ' ? '\u00A0' : letter}
                </span>
              ))}
            </span>
            <span className="sr-only">{children}</span>
          </span>
          {sublabel && (
            <span
              className={cn(
                'mt-0.5 block truncate font-mono-label text-[11px] tabular-nums md:hidden',
                subText,
              )}
            >
              {sublabel}
            </span>
          )}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {sublabel && (
          <span
            className={cn(
              'hidden font-mono-label text-[13px] tabular-nums transition-colors duration-200 md:inline',
              subText,
            )}
          >
            {sublabel}
          </span>
        )}
        <span
          aria-hidden="true"
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-200 sm:h-11 sm:w-11',
            tone === 'dark'
              ? 'border-cream/22 bg-transparent text-cream group-hover:border-coral group-hover:bg-coral group-hover:text-espresso'
              : 'border-rule bg-transparent text-espresso group-hover:border-espresso group-hover:bg-espresso group-hover:text-cream',
          )}
        >
          <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={2} />
        </span>
      </div>
    </a>
  );
}

export interface ConnectFlipLinksProps {
  email: string;
  instagram: string;
  instagramUrl: string;
  linkedin?: string;
  linkedinUrl?: string;
  heading?: string;
  description?: string;
  tone?: 'dark' | 'light';
  /** Render edge-to-edge across the viewport inside a .spread container. */
  bleed?: boolean;
  className?: string;
}

const DEFAULT_LINKEDIN_HANDLE = 'in/tcet-ewt-a5b5923b7';
const DEFAULT_LINKEDIN_URL = 'https://www.linkedin.com/in/tcet-ewt-a5b5923b7/';

export function ConnectFlipLinks({
  email,
  instagram,
  instagramUrl,
  linkedin,
  linkedinUrl,
  heading = 'Connect with TCET-EWT',
  description = 'Write to the chapter, follow Saturday drives, or connect with the committee on LinkedIn.',
  tone = 'dark',
  bleed = false,
  className,
}: ConnectFlipLinksProps) {
  const safeLinkedInUrl = linkedinUrl?.trim() || DEFAULT_LINKEDIN_URL;
  const safeLinkedInLabel = linkedin?.trim() || DEFAULT_LINKEDIN_HANDLE;

  const inner = (
    <div className={bleed ? 'spread' : undefined}>
      <div className="mb-8 flex flex-col justify-between gap-3 sm:mb-10 md:flex-row md:items-end">
        <div>
          <p
            className={cn(
              'font-mono-label text-[13px]',
              tone === 'dark' ? 'text-coral' : 'text-brass-ink',
            )}
          >
            {heading}
          </p>
          <p
            className={cn(
              'mt-2 max-w-[46ch] text-[16px] leading-relaxed',
              tone === 'dark' ? 'text-cream/75' : 'text-ink-2',
            )}
          >
            {description}
          </p>
        </div>
        <p
          className={cn(
            'font-mono-label text-[13px] tabular-nums',
            tone === 'dark' ? 'text-cream/55' : 'text-ink-2',
          )}
        >
          03 channels · TCET Mumbai
        </p>
      </div>

      <div className="w-full">
        <FlipLink
          index="01"
          href={`mailto:${email}`}
          icon={<GmailIcon className="h-5 w-5" />}
          sublabel={email}
          ariaLabel={`Email TCET-EWT via Gmail at ${email}`}
          tone={tone}
        >
          Gmail
        </FlipLink>
        <FlipLink
          index="02"
          href={instagramUrl}
          external
          icon={<InstagramIcon className="h-5 w-5 text-[#E85D88]" />}
          sublabel={instagram}
          ariaLabel={`Follow TCET-EWT on Instagram (${instagram})`}
          tone={tone}
        >
          Instagram
        </FlipLink>
        <FlipLink
          index="03"
          href={safeLinkedInUrl}
          external
          icon={<LinkedInIcon className="h-5 w-5" />}
          sublabel={safeLinkedInLabel}
          ariaLabel={`Connect with TCET-EWT on LinkedIn (${safeLinkedInLabel})`}
          tone={tone}
        >
          LinkedIn
        </FlipLink>
      </div>
    </div>
  );

  if (bleed) {
    return (
      <section
        aria-label={heading}
        className={cn(
          'w-full py-16 lg:py-24',
          tone === 'dark' ? 'bg-espresso text-cream' : 'bg-cream text-espresso border-t border-rule',
          className,
        )}
      >
        {inner}
      </section>
    );
  }

  return (
    <div
      className={cn(
        'rounded-[24px] p-6 sm:p-8 lg:p-10',
        tone === 'dark'
          ? 'bg-espresso text-cream'
          : 'border border-rule bg-cream text-espresso',
        className,
      )}
    >
      {inner}
    </div>
  );
}

/** Alias matching the original 21st.dev flip-links API. */
export const Component = ConnectFlipLinks;
