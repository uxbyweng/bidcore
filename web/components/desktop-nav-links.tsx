'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_LINKS, isActiveLink } from '@/lib/nav';

// normale textlinks im desktop-header
export function DesktopNavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex items-center gap-5">
      {NAV_LINKS.map((link) => {
        const active = isActiveLink(pathname, link.href);

        // hover: orange + unterstrichen, aktiv: immer orange + unterstrichen
        let className =
          'text-sm font-medium underline-offset-4 hover:text-blood-orange-dark hover:underline';
        let ariaCurrent: 'page' | undefined = undefined;
        if (active) {
          className = className + ' text-blood-orange-dark underline';
          ariaCurrent = 'page';
        }

        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={ariaCurrent}
              className={className}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
