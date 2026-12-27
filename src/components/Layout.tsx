import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BookLogo } from '@/components/BookLogo';
import { BlankLastPage } from '@/components/BlankLastPage';
import { cn } from '@/lib/utils';

const TOP_NAV = [
  { label: 'Our work', to: '/programmes' },
  { label: 'Stories', to: '/stories' },
  { label: 'Team', to: '/team' },
  { label: 'Epiphany', to: '/epiphany' },
  { label: 'Calendar', to: '/calendar' },
] as const;

const MOBILE_BAR = [
  { label: 'Work', to: '/programmes' },
  { label: 'Stories', to: '/stories' },
  { label: 'Epiphany', to: '/epiphany' },
  { label: 'Join', to: '/join' },
] as const;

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
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    setNavHidden(false);
    setNavScrolled(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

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

      {/* Floating Burrow-style header with smart auto-hide on scroll */}
      <header
        data-hidden={navHidden ? 'true' : 'false'}
        data-scrolled={navScrolled ? 'true' : 'false'}
        onFocus={() => setNavHidden(false)}
        className="smart-header sticky top-0 z-30 h-[84px] bg-cream"
      >
        <div className="spread flex h-full items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="TCET-EWT Students' Chapter, back to home"
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-cream py-2 pl-2 pr-4 transition-colors duration-150 hover:bg-oat"
          >
            <BookLogo />
            <span className="flex flex-col leading-[1.05]">
              <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-espresso">
                ewt
              </span>
              <span className="text-[13px] font-normal text-ink-2">
                tcet chapter
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <nav
              aria-label="Primary navigation"
              className="flex items-center gap-1 rounded-full bg-oat p-1.5"
            >
              {TOP_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex h-[40px] items-center whitespace-nowrap rounded-full px-4 text-[15px] font-medium transition-[background-color,color,box-shadow] duration-150',
                      isActive
                        ? 'bg-cream text-espresso shadow-[0_1px_2px_rgba(31,11,8,0.08)]'
                        : 'text-espresso/85 hover:bg-cream/60 hover:text-espresso',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <Link to="/join" className="btn-arch whitespace-nowrap">
              Join us
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="btn-press inline-flex min-h-[44px] items-center rounded-full bg-oat px-5 text-[14px] font-medium text-espresso md:hidden"
          >
            Menu
          </button>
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
                  <BookLogo />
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
              <p className="font-mono-label text-espresso">tcetewt@gmail.com</p>
              <p className="mt-1">@tcet_ewt · Kandivali East, Mumbai</p>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main id="main-content" className="pb-20 md:pb-0">
        {children}
        {!hideBlankPage && <BlankLastPage />}
      </main>

      {/* Warm airy cream footer */}
      <footer className="border-t border-rule bg-cream pb-24 text-espresso md:pb-0">
        <div className="spread py-14 lg:py-16">
          <div className="grid gap-10 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BookLogo />
                <span className="flex flex-col leading-[1.05]">
                  <span className="font-display text-[21px] font-medium tracking-[-0.02em] text-espresso">
                    ewt
                  </span>
                  <span className="text-[13px] text-ink-2">tcet chapter</span>
                </span>
              </Link>
              <p className="mt-4 max-w-[38ch] text-[15px] leading-relaxed text-ink-2">
                Education Today, Empowerment Tomorrow. A UGC Lifelong Learning and Extension student chapter at Thakur College of Engineering and Technology, Mumbai.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <a
                  href="mailto:tcetewt@gmail.com"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-oat px-4 font-mono-label text-[13px] text-espresso transition-colors duration-150 hover:bg-coral"
                >
                  tcetewt@gmail.com
                </a>
                <a
                  href="https://www.instagram.com/tcet_ewt/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center font-mono-label text-[13px] text-ink-2 underline decoration-rule-strong underline-offset-[5px] hover:text-espresso"
                >
                  @tcet_ewt
                </a>
              </div>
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

      {/* Mobile sticky bottom pill bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-4 border-t border-rule bg-cream/95 text-espresso md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {MOBILE_BAR.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex min-h-[60px] items-center justify-center border-t-2 text-[13px] font-medium transition-colors duration-150',
                isActive
                  ? 'border-coral text-espresso'
                  : 'border-transparent text-ink-2 hover:text-espresso',
              )
            }
          >
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
