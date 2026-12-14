import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CircleUserRound, Menu, X } from 'lucide-react';
import BrandMark from '@/shared/ui/BrandMark';
import { ThemeCycleButton } from '@/shared/theme/ThemeToggle';
import { usePageScrollProgress } from '@/shared/motion/scroll';

export const SITE_NAV = [
  { to: '/meetings', label: 'My meetings' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
  { to: '/help', label: 'Help' },
];

function navLinkClass({ isActive }) {
  return `rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet ${
    isActive
      ? 'bg-white text-midnight shadow-[0_1px_2px_rgba(8,11,26,0.08)] dark:bg-white/10 dark:text-white'
      : 'text-[#2C3052] hover:bg-white/70 dark:text-[#D5D8EA] dark:hover:bg-white/[0.06]'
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
    <header className="relative z-40 mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
      <BrandMark />

      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        {SITE_NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className={navLinkClass}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-1">
        <ThemeCycleButton />
        <Link
          to="/profile"
          aria-label="Profile and settings"
          title="Profile and settings"
          className="hidden h-11 w-11 items-center justify-center rounded-full text-[#2C3052] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet dark:text-[#D5D8EA] dark:hover:bg-white/10 md:inline-flex"
        >
          <CircleUserRound className="h-5 w-5" />
        </Link>
        <button
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#2C3052] hover:bg-white dark:text-[#D5D8EA] dark:hover:bg-white/10 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {isMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-midnight/50 animate-[fadeIn_160ms_ease-out]" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute inset-x-0 top-0 animate-[dropIn_220ms_cubic-bezier(.2,.8,.3,1)] rounded-b-[28px] bg-haze px-5 pb-6 pt-4 shadow-2xl dark:bg-[#13162E]">
            <div className="flex h-10 items-center justify-between">
              <BrandMark />
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close menu"
                className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#2C3052] hover:bg-white dark:text-[#D5D8EA] dark:hover:bg-white/10"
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
                    `flex h-14 items-center border-b border-[#D9DCEA] font-display text-2xl font-semibold tracking-[-0.02em] last:border-0 dark:border-white/10 ${
                      isActive ? 'text-violet dark:text-[#8FA2FF]' : 'text-midnight dark:text-white'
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
    <div className="flex min-h-[100dvh] flex-col bg-haze text-midnight transition-colors duration-300 dark:bg-[#05060F] dark:text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[3px]">
        <div className="scroll-progress-bar h-full bg-gradient-to-r from-violet via-[#8FA2FF] to-daylight" />
      </div>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export default SiteLayout;
