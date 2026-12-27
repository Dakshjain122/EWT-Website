import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  name: string;
  url: string;
  icon: LucideIcon;
}

export interface NavBarProps {
  items: readonly NavItem[];
  className?: string;
  /** Keep inline inside the sticky header or float fixed at bottom on mobile. */
  variant?: 'inline' | 'floating';
  /** Unique motion layoutId when rendering more than one navbar instance (desktop + mobile). */
  layoutId?: string;
  /** Label visibility across breakpoints. */
  labelVisibility?: 'desktop' | 'always' | 'mobile-stacked';
  ariaLabel?: string;
}

function isRouteActive(pathname: string, url: string): boolean {
  const cleanUrl = url.split('#')[0] || '/';
  if (cleanUrl === '/') return pathname === '/';
  return pathname === cleanUrl || pathname.startsWith(`${cleanUrl}/`);
}

export function NavBar({
  items,
  className,
  variant = 'floating',
  layoutId = 'tubelight-lamp',
  labelVisibility = 'desktop',
  ariaLabel = 'Primary navigation',
}: NavBarProps) {
  const { pathname } = useLocation();
  const activeItem =
    items.find((item) => isRouteActive(pathname, item.url)) ?? null;

  const wrapperClass =
    variant === 'floating'
      ? 'fixed bottom-3 left-1/2 z-30 max-w-[calc(100vw-24px)] -translate-x-1/2 sm:bottom-5'
      : 'relative inline-flex';

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(wrapperClass, className)}
      style={
        variant === 'floating'
          ? { marginBottom: 'env(safe-area-inset-bottom)' }
          : undefined
      }
    >
      <div
        className={cn(
          'flex items-center rounded-full border border-rule bg-oat p-1.5',
          variant === 'floating'
            ? 'gap-1 border-espresso/15 bg-cream shadow-[0_8px_28px_rgba(31,11,8,0.16)]'
            : 'gap-1 shadow-[0_1px_2px_rgba(31,11,8,0.06)]',
        )}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem?.url === item.url;

          return (
            <Link
              key={item.url}
              to={item.url}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.name}
              className={cn(
                'relative isolate inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full text-[14px] font-medium transition-colors duration-150',
                labelVisibility === 'mobile-stacked'
                  ? 'min-h-[46px] min-w-[60px] flex-col gap-0.5 px-2.5 py-1.5 text-[11px]'
                  : 'h-[40px] px-4 text-[15px]',
                isActive
                  ? 'text-espresso'
                  : 'text-espresso/75 hover:bg-cream/55 hover:text-espresso',
              )}
            >
              {labelVisibility === 'always' && (
                <span className="inline-flex items-center gap-2">
                  <Icon className="h-[16px] w-[16px] shrink-0" strokeWidth={2} />
                  <span>{item.name}</span>
                </span>
              )}

              {labelVisibility === 'desktop' && (
                <>
                  <span className="hidden md:inline">{item.name}</span>
                  <span className="md:hidden">
                    <Icon className="h-[19px] w-[19px]" strokeWidth={2.2} />
                  </span>
                </>
              )}

              {labelVisibility === 'mobile-stacked' && (
                <>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.4 : 2} />
                  <span className="leading-none">{item.name}</span>
                </>
              )}

              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  aria-hidden="true"
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 30,
                  }}
                  className={cn(
                    'absolute inset-0 -z-10 rounded-full',
                    variant === 'floating'
                      ? 'bg-oat shadow-[inset_0_0_0_1px_rgba(31,11,8,0.08)]'
                      : 'bg-cream shadow-[0_1px_3px_rgba(31,11,8,0.1)]',
                  )}
                >
                  <span className="absolute -top-[5px] left-1/2 h-[4px] w-8 -translate-x-1/2 rounded-t-full bg-coral">
                    <span className="absolute -left-2 -top-2 h-5 w-12 rounded-full bg-coral/30 blur-md" />
                    <span className="absolute -top-1 left-0 h-4 w-8 rounded-full bg-coral/25 blur-sm" />
                    <span className="absolute left-2 top-0 h-3 w-4 rounded-full bg-mustard/35 blur-sm" />
                  </span>
                </motion.span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
