import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  BookText,
  UserPlus,
  Users,
} from 'lucide-react';
import { BookLogo, BrandLockup } from '@/components/BookLogo';
import { BlankLastPage } from '@/components/BlankLastPage';
import { JoinSpreadSection } from '@/components/JoinSpreadSection';
import { ConnectFlipLinks } from '@/components/ui/flip-links';
import { NavBar, type NavItem } from '@/components/ui/tubelight-navbar';
import { useSnapshot } from '@/hooks/useSnapshot';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { cn } from '@/lib/utils';

const ROUTE_PREFETCH: Record<string, () => Promise<unknown>> = {
  '/programmes': () => import('@/pages/WorkHubPage'),
  '/team': () => import('@/pages/TeamPage'),
  '/epiphany': () => import('@/pages/EpiphanyPage'),
  '/join': () => import('@/pages/JoinPage'),
};

const TOP_NAV: readonly NavItem[] = [
  { name: 'Work & Events', url: '/programmes', icon: BookOpen },
  { name: 'Team', url: '/team', icon: Users },
  { name: 'Epiphany', url: '/epiphany', icon: BookText },
];

const MOBILE_BAR: readonly NavItem[] = [
  { name: 'Work', url: '/programmes', icon: BookOpen },
  { name: 'Team', url: '/team', icon: Users },
  { name: 'Epiphany', url: '/epiphany', icon: BookText },
  { name: 'Join', url: '/join', icon: UserPlus },
];

const ALL_ROUTES = [
  { code: '00', label: 'Home', to: '/' },
  { code: '01', label: 'Our work', to: '/programmes' },
  { code: '02', label: 'Stories', to: '/stories' },
  { code: '03', label: 'Calendar', to: '/calendar' },
  { code: '04', label: 'Epiphany', to: '/epiphany' },
  { code: '05', label: 'About', to: '/about' },
  { code: '06', label: 'Team', to: '/team' },
  { code: '07', label: 'Passport', to: '/passport' },
  { code: '08', label: 'Contact', to: '/contact' },
  { code: '09', label: 'Join', to: '/join' },
  { code: '10', label: 'Wada chapter', to: '/wada' },
] as const;

const FOOTER_GROUPS = [
  {
    heading: 'Explore',
    links: [
      ['/programmes', 'Our work'],
      ['/stories', 'Stories'],
      ['/calendar', 'Calendar'],
      ['/epiphany', 'Epiphany'],
    ],
  },
  {
    heading: 'Chapter',
    links: [
      ['/about', 'About'],
      ['/team', 'Team'],
      ['/wada', 'Wada chapter'],
      ['/admin', 'Admin gate'],
    ],
  },
  {
    heading: 'Participate',
    links: [
      ['/passport', 'Passport'],
      ['/contact', 'Contact'],
      ['/join', 'Join in 5 fields'],
    ],
  },
] as const;

interface LayoutProps {
  children: ReactNode;
  hideBlankPage?: boolean;
}

export function Layout({ children, hideBlankPage = false }: LayoutProps) {
  const { pathname, hash } = useLocation();
  const snapshot = useSnapshot();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const lenisRef = useSmoothScroll();

  useEffect(() => {
    setDrawerOpen(false);
    setNavHidden(false);
    setNavScrolled(false);
    if (hash) {
      const targetId = hash.slice(1);
      let attempts = 0;
      let timer = 0;
      const tryScroll = () => {
        const el = document.getElementById(targetId);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { duration: 0.9 });
          } else {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }
        if (attempts < 15) {
          attempts += 1;
          timer = window.setTimeout(tryScroll, 80);
        }
      };
      tryScroll();
      return () => window.clearTimeout(timer);
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash, lenisRef]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = window.scrollY;
    let travel = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setNavScrolled(y > 32);
      const delta = y - last;
      last = y;
      if (!delta) return;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (y < 120 || travel < -24) setNavHidden(false);
      else if (travel > 24 && !drawerOpen) setNavHidden(true);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  return (
    <div className="relative min-h-svh bg-cream text-espresso">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Unified floating white pill navbar across every page with real EWT logo & Join us ↗ effect */}
      <header
        data-hidden={navHidden ? 'true' : 'false'}
        data-scrolled={navScrolled ? 'true' : 'false'}
        onFocus={() => setNavHidden(false)}
        className="smart-header pointer-events-none fixed inset-x-0 top-3 z-40 border-b-0 px-3 sm:top-4 sm:px-6"
      >
        <div className="pointer-events-auto mx-auto flex h-[56px] max-w-[1000px] items-center justify-between gap-3 rounded-full bg-[#FFFFFF] pl-2.5 pr-1.5 text-[#141414] shadow-[0_14px_40px_rgba(0,0,0,0.22)] ring-1 ring-[#141414]/8 sm:h-[60px] sm:pl-3 sm:pr-2">
          <Link
            to="/"
            aria-label={`${snapshot.site.name}, back to home`}
            className="inline-flex shrink-0 items-center rounded-full px-2 py-1 transition-opacity hover:opacity-80"
          >
            <img
              src="/images/brand/ewt-logo.png"
              alt="EWT TCET Extension Work Team"
              width={168}
              height={78}
              className="h-9 w-auto shrink-0 object-contain sm:h-[42px]"
            />
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {TOP_NAV.map((item) => {
              const isWorkHub =
                item.url === '/programmes' &&
                (pathname === '/programmes' ||
                  pathname.startsWith('/stories') ||
                  pathname === '/calendar');
              const active =
                isWorkHub ||
                pathname === item.url ||
                (item.url !== '/' && pathname.startsWith(`${item.url}/`));
              return (
                <Link
                  key={item.url}
                  to={item.url}
                  onMouseEnter={() => ROUTE_PREFETCH[item.url]?.()}
                  onFocus={() => ROUTE_PREFETCH[item.url]?.()}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                    active
                      ? 'bg-[#141414]/8 text-[#141414]'
                      : 'text-[#141414]/75 hover:text-[#141414]'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/join"
              onMouseEnter={() => ROUTE_PREFETCH['/join']?.()}
              onFocus={() => ROUTE_PREFETCH['/join']?.()}
              className="kf-cta-btn kf-cta-dark max-md:!hidden md:inline-flex"
            >
              <span className="kf-cta-label">
                <span>Join us</span>
                <span aria-hidden="true">Join us</span>
              </span>
              <span className="kf-cta-circle" aria-hidden="true">
                <ArrowUpRight className="kf-cta-arrow kf-cta-arrow-out" strokeWidth={2.2} />
                <ArrowUpRight className="kf-cta-arrow kf-cta-arrow-in" strokeWidth={2.2} />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="btn-press inline-flex min-h-[42px] items-center rounded-full bg-[#141414] px-4 text-[13.5px] font-semibold text-[#ECE6D8] md:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      {/* Warm cream mobile drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-espresso/45 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="overlay-scroll flex h-full w-[min(320px,90vw)] flex-col justify-between overflow-y-auto bg-cream p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-rule pb-4">
                <div className="flex items-center gap-2.5">
                  <BookLogo className="h-9" />
                  <span className="font-display text-[19px] text-espresso">Menu</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-oat px-4 text-[13px] font-medium text-espresso"
                >
                  Close
                </button>
              </div>
              <nav aria-label="All routes" className="mt-3 divide-y divide-rule">
                {ALL_ROUTES.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[48px] items-center gap-3 rounded-xl px-2 text-[15px] font-medium',
                        isActive ? 'bg-oat text-espresso' : 'text-ink-2 hover:bg-oat hover:text-espresso',
                      )
                    }
                  >
                    <span className="w-7 font-mono-label text-[13px] text-brass-ink">{link.code}</span>
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="mt-6 border-t border-rule pt-4 text-[13px] text-ink-2">
              <p className="font-mono-label text-espresso">{snapshot.site.email}</p>
              <p className="mt-1">{snapshot.site.instagram} · {snapshot.site.linkedin || 'in/tcet-ewt-a5b5923b7'}</p>
              <p className="mt-1">Kandivali East, Mumbai</p>
            </div>
          </div>
        </div>
      )}

      {/* Main content (top padding clears fixed pill navbar on non-dark-hero routes) */}
      <main
        id="main-content"
        className={
          pathname === '/team' ||
          pathname === '/about' ||
          pathname === '/epiphany' ||
          pathname === '/passport' ||
          pathname === '/programmes' ||
          pathname === '/stories' ||
          pathname === '/calendar'
            ? undefined
            : 'pt-[78px] sm:pt-[90px]'
        }
      >
        {children}
        {!hideBlankPage && <BlankLastPage />}
      </main>

      {/* Full-bleed Espresso Connect Flip Links band followed by Come in. Join spread on every public page */}
      <div className="relative z-[35]">
        {pathname !== '/admin' && (
          <>
            <ConnectFlipLinks
              email={snapshot.site.email}
              instagram={snapshot.site.instagram}
              instagramUrl={snapshot.site.instagramUrl}
              linkedin={snapshot.site.linkedin}
              linkedinUrl={snapshot.site.linkedinUrl}
              heading={`Connect with ${snapshot.site.shortName}`}
              tone="dark"
              bleed
            />
            {pathname !== '/join' && <JoinSpreadSection />}
          </>
        )}

        {/* Warm airy cream footer */}
        <footer className="border-t border-rule bg-cream pb-28 text-espresso md:pb-0">
          <div className="spread py-14 lg:py-16">
            <div className="grid gap-10 md:grid-cols-12 md:items-start">
              <div className="md:col-span-5">
                <Link
                  to="/"
                  aria-label="Thakur College of Engineering and Technology, EWT Students' Chapter, back to home"
                  className="inline-flex items-center"
                >
                  <BrandLockup size="lg" />
                </Link>
                <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink-2">
                  {snapshot.site.tagline}. A UGC Lifelong Learning and Extension student chapter at Thakur College of Engineering and Technology, Mumbai.
                </p>
              </div>

              <nav
                aria-label="Footer navigation"
                className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7"
              >
                {FOOTER_GROUPS.map((group) => (
                  <div key={group.heading}>
                    <p className="font-mono-label text-[13px] text-brass-ink">
                      {group.heading}
                    </p>
                    <ul className="mt-3 space-y-1">
                      {group.links.map(([href, label]) => (
                        <li key={href}>
                          <Link
                            to={href}
                            className="inline-flex min-h-[36px] items-center text-[15px] text-ink-2 transition-colors duration-150 hover:text-espresso"
                          >
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>

            <div className="mt-12 flex flex-col justify-between gap-3 border-t border-rule pt-6 text-[13px] text-ink-2 sm:flex-row sm:items-center">
              <p>A Block, Thakur Educational Campus, Thakur Village, Kandivali East, Mumbai 400101</p>
              <p className="font-mono-label">Issues · Innovation · Impact · Vol. 2026-27</p>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile floating Tubelight navigation dock */}
      <NavBar
        items={MOBILE_BAR}
        variant="floating"
        layoutId="ewt-tubelight-mobile"
        labelVisibility="mobile-stacked"
        ariaLabel="Mobile quick navigation"
        className="md:hidden"
      />
    </div>
  );
}
