import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiOutlineMenuAlt3, HiX } from 'react-icons/hi';
import Logo from './Logo';

// Links point to sections of the home page, so they also work from /book.
export const navLinks = [
  { label: 'Home', to: '/#top' },
  { label: 'About', to: '/#about' },
  { label: 'Services', to: '/#services' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Gallery', to: '/#gallery' },
  { label: 'Contact', to: '/#contact' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the page or section changes.
  useEffect(() => setOpen(false), [location.key]);

  // Close the mobile menu with the Escape key, and when the screen becomes
  // wide enough to show the desktop navigation.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = (e) => e.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-ink/95 shadow-[inset_0_-1px_0_rgb(198_163_106/0.2)] backdrop-blur">
      <div className="mx-auto flex h-(--header-h) max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8">
        <Link to="/#top" aria-label="TAL Salon home" className="flex h-11 shrink-0 items-center">
          <Logo className="w-24 sm:w-32 [@media(max-height:500px)]:w-24" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-4">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-10 items-center rounded-full px-3 text-label font-normal whitespace-nowrap text-cream/85 transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          <Link
            to="/book"
            className="inline-flex min-h-10 items-center rounded-full bg-gold px-4 text-label whitespace-nowrap text-ink transition-colors hover:bg-cream sm:px-6"
          >
            Book Now
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-2xl text-cream hover:text-gold lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <HiX /> : <HiOutlineMenuAlt3 />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          // Never taller than the screen below the header – scrolls instead,
          // so every link stays reachable on short (landscape) screens.
          className="max-h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain border-t border-gold/20 bg-ink lg:hidden"
        >
          <ul className="mx-auto grid max-w-7xl px-4 py-3 sm:grid-cols-2 sm:gap-x-10 sm:px-8">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center border-b border-cream/10 text-body text-cream/90 hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
