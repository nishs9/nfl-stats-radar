'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import PlayerSearch from '@/components/PlayerSearch';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/compare', label: 'Player Comparison' },
  { href: '/power-rankings', label: 'Power Rankings' },
  { href: '/scatter-plot', label: 'Stats Scatter Plot' },
  { href: '/sim-engine-picks', label: 'Sim Engine Picks' },
];

function isActivePath(pathname: string, href: string) {
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({
  pathname,
  onNavigate,
  stacked = false,
}: {
  pathname: string;
  onNavigate?: () => void;
  stacked?: boolean;
}) {
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active = isActivePath(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
              stacked ? 'block' : ''
            } ${
              active ? 'bg-white/15 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1280) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <header className={`sticky top-0 w-full text-white shadow-md ${menuOpen ? 'z-50' : 'z-40'}`} style={{ backgroundColor: 'var(--brand-primary)' }}>
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 xl:gap-6">
        <button
          type="button"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-white/10 xl:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
            </svg>
          ) : (
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>

        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/site_logo_v2.png"
            alt="NFL Stats Radar Logo"
            width={40}
            height={40}
            className="object-contain"
            priority
          />
          <span className="hidden text-lg font-bold whitespace-nowrap sm:inline">NFL Stats Radar</span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
          <NavLinks pathname={pathname} />
        </nav>

        <div className="ml-auto min-w-0 w-full max-w-80 xl:w-80 xl:shrink-0">
          <PlayerSearch compact placeholder="Search players..." />
        </div>
      </div>

      {menuOpen && (
        <div className="xl:hidden">
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/50"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id="mobile-nav"
            className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-1 px-4 py-6 shadow-xl"
            style={{ backgroundColor: 'var(--brand-primary)' }}
            aria-label="Primary"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-bold">Menu</span>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <NavLinks pathname={pathname} stacked onNavigate={() => setMenuOpen(false)} />
          </nav>
        </div>
      )}
    </header>
  );
}
