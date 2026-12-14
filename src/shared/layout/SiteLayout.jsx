import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CircleUserRound, Menu, X } from 'lucide-react';
import BrandMark from '@/shared/ui/BrandMark';
import { usePageScrollProgress } from '@/shared/motion/scroll';

export const SITE_NAV = [
  { to: '/meetings', label: 'My meetings' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
];

function navLinkClass({ isActive }) {
  return `rounded-full px-3.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-daylight ${
    isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:text-white'
  }`;
}

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass-panel !rounded-full mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-4 pl-4 pr-2 sm:pl-5">
      <BrandMark tone="light" />

      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        {SITE_NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className={navLinkClass}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-1">
        <Link
          to="/"
          className="cta-primary hidden h-10 items-center rounded-full px-5 text-sm font-semibold sm:inline-flex"
        >
          New meeting
        </Link>
        <Link
          to="/profile"
          aria-label="Profile and settings"
          title="Profile and settings"
          className="hidden h-11 w-11 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-daylight md:inline-flex"
        >
          <CircleUserRound className="h-5 w-5" />
        </Link>
        <button
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {isMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-void/70 backdrop-blur-sm animate-[fadeIn_160ms_ease-out]" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute inset-x-0 top-0 animate-[dropIn_220ms_cubic-bezier(.2,.8,.3,1)] rounded-b-[28px] border-b border-white/10 bg-[#070A18]/95 px-5 pb-6 pt-4 shadow-2xl backdrop-blur-xl">
            <div className="flex h-10 items-center justify-between">
              <BrandMark tone="light" />
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
                className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Main" className="mt-4 flex flex-col">
              {[...SITE_NAV, { to: '/profile', label: 'Profile & settings' }].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex h-14 items-center border-b border-white/10 font-cine text-[32px] last:border-0 ${
                      isActive ? 'text-daylight' : 'text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-midnight px-5 py-12 text-white dark:bg-[#03040B] sm:px-8">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <BrandMark tone="light" />
          <p className="mt-3 max-w-[22rem] text-sm leading-6 text-white/60">
            Video calls that work across borders. Free, in your browser, on any device.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
          {[...SITE_NAV, { to: '/profile', label: 'Profile & settings' }].map((item) => (
            <Link key={item.to} to={item.to} className="rounded py-1 text-white/75 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mx-auto mt-10 max-w-[1180px] text-xs text-white/45">© {new Date().getFullYear()} MeetSphere</p>
    </footer>
  );
}

/** Page shell for every non-meeting page. */
function SiteLayout({ children }) {
  const location = useLocation();
  usePageScrollProgress();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.pathname, location.hash]);

  return (
    // Every content page wears the website's look: always dark, deep space backdrop, soft light, grain.
    <div className="dark relative isolate flex min-h-[100dvh] flex-col bg-void font-sans text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 [background:radial-gradient(50%_40%_at_15%_0%,rgba(79,107,255,0.18),transparent_70%),radial-gradient(45%_40%_at_90%_10%,rgba(139,92,246,0.16),transparent_70%),radial-gradient(60%_40%_at_50%_110%,rgba(46,230,240,0.12),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(70%_55%_at_50%_20%,black,transparent)]" />
        <div className="film-grain absolute -inset-[10%]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[2px]">
        <div className="scroll-progress-bar h-full bg-gradient-to-r from-electric via-[#8FA2FF] to-daylight" />
      </div>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <div className="border-t border-white/[0.06]">
        <SiteFooter />
      </div>
    </div>
  );
}

export default SiteLayout;
