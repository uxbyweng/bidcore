'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MenuIcon, XIcon } from 'lucide-react';
import { signOut } from '@/app/login/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import { getNavLinks, isActiveLink } from '@/lib/nav';
import { WatchlistCount } from '@/components/watchlist-count';

type MobileMenuProps = {
  signedIn: boolean;
};

// hamburger-menü
export function MobileMenu({ signedIn }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // escape schließt menu
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    // aufräumen, wenn das menü zu geht
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  let buttonLabel = 'Open menu';
  let icon = <MenuIcon />;
  if (open) {
    buttonLabel = 'Close menu';
    icon = <XIcon />;
  }

  return (
    <>
      <Button
        ref={buttonRef}
        variant="ghost"
        size="icon"
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
      >
        {icon}
      </Button>

      <nav
        id="mobile-menu"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 border-b bg-card px-4 py-4 shadow-md"
      >
        <div className="flex flex-col gap-2">
          {getNavLinks(signedIn).map((link) => {
            const active = isActiveLink(pathname, link.href);

            // aktiver link orange, alle anderen mit rahmen
            let variant: 'default' | 'outline' = 'outline';
            let ariaCurrent: 'page' | undefined = undefined;
            if (active) {
              variant = 'default';
              ariaCurrent = 'page';
            }

            // zähler nur beim watchlist-link
            let count = null;
            if (link.href === '/watchlist') {
              count = <WatchlistCount />;
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                aria-current={ariaCurrent}
                className={buttonVariants({
                  variant,
                  size: 'lg',
                  className: 'w-full',
                })}
              >
                {link.label}
                {count}
              </Link>
            );
          })}

          {/* trennlinie: konto-aktionen sehen nicht wie menüpunkte aus */}
          {signedIn ? (
            <form action={signOut} className="mt-2 border-t pt-4">
              <Button
                type="submit"
                variant="outline"
                size="lg"
                className="w-full"
                onClick={closeMenu}
              >
                Sign out
              </Button>
            </form>
          ) : (
            <div className="mt-2 flex flex-col gap-2 border-t pt-4">
              <Link
                href="/login"
                onClick={closeMenu}
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className: 'w-full',
                })}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={closeMenu}
                className={buttonVariants({ size: 'lg', className: 'w-full' })}
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
