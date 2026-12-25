'use client';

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

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full text-white shadow-md" style={{ backgroundColor: 'var(--brand-primary)' }}>
      <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/site_logo_v2.png"
            alt="NFL Stats Radar Logo"
            width={40}
            height={40}
            className="object-contain"
            priority
          />
          <span className="text-lg font-bold whitespace-nowrap">NFL Stats Radar</span>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                  active ? 'bg-white/15 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto w-80 shrink-0">
          <PlayerSearch compact placeholder="Search players..." />
        </div>
      </div>
    </header>
  );
}
