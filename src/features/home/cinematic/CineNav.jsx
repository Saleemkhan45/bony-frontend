import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandMark from '@/shared/ui/BrandMark/BrandMark';
import Magnetic from './Magnetic';

const LINKS = [
  { href: '#experience', label: 'Experience' },
  { href: '#features', label: 'Features' },
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

function CineNav({ onStart, isStarting }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handle = () => setScrolled(window.scrollY > 24);
    handle();
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const handleKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Main"
        className={`mx-auto flex h-14 max-w-[1200px] items-center justify-between rounded-full pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-5 ${
          scrolled ? 'glass-panel !rounded-full' : 'border border-transparent'
        }`}
      >
        <BrandMark tone="light" />
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="rounded-full px-3.5 py-2 text-sm text-white/65 transition-colors hover:text-white">
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/meetings" className="rounded-full px-3.5 py-2 text-sm text-white/65 transition-colors hover:text-white">
              My meetings
            </Link>
          </li>
        </ul>
        <div className="flex items-center gap-1">
          <Magnetic strength={0.2}>
            <button type="button" onClick={onStart} disabled={isStarting} className="cta-primary hidden h-10 items-center rounded-full px-5 text-sm font-semibold sm:inline-flex">
              {isStarting ? 'Starting…' : 'Start a meeting'}
            </button>
          </Magnetic>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-void/95 px-6 pb-10 pt-5 backdrop-blur-xl animate-[fadeIn_200ms_ease-out] md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between">
            <BrandMark tone="light" />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10">
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-10 space-y-1">
            {LINKS.map((link, index) => (
              <li key={link.href} className="animate-[riseIn_500ms_cubic-bezier(.2,.8,.2,1)_both]" style={{ animationDelay: `${index * 50}ms` }}>
                <a href={link.href} onClick={() => setOpen(false)} className="block py-2 font-cine text-[44px] leading-tight text-white">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/meetings" className="block py-2 font-cine text-[44px] leading-tight text-white">
                My meetings
              </Link>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onStart();
            }}
            disabled={isStarting}
            className="cta-primary mt-auto h-14 rounded-full text-base font-semibold"
          >
            Start a meeting
          </button>
        </div>
      ) : null}
    </header>
  );
}

export default CineNav;
