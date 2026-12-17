'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WatchlistCount } from '@/components/watchlist-count';
import { getNavLinks, isActiveLink } from '@/lib/nav';

type DesktopNavLinksProps = {
  signedIn: boolean;
};

// normale textlinks im desktop-header
export function DesktopNavLinks({ signedIn }: DesktopNavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex items-center gap-4">
      {getNavLinks(signedIn).map((link) => {
        const active = isActiveLink(pathname, link.href);

        // hover: orange + unterstrichen, aktiv: immer orange + unterstrichen
        let className =
          'inline-flex items-center text-sm font-medium underline-offset-4 hover:text-blood-orange-dark hover:underline';
        let ariaCurrent: 'page' | undefined = undefined;
        if (active) {
          className = className + ' text-blood-orange-dark underline';
          ariaCurrent = 'page';
        }

        // zähler nur beim watchlist-link
        let count = null;
        if (link.href === '/watchlist') {
          count = <WatchlistCount />;
        }

        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={ariaCurrent}
              className={className}
            >
              {link.label}
              {count}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
