'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MenuIcon, XIcon } from 'lucide-react';
import { signOut } from '@/app/login/actions';
import { Button, buttonVariants } from '@/components/ui/button';

type MobileMenuProps = {
  signedIn: boolean;
};

// hamburger-menü
export function MobileMenu({ signedIn }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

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
        {signedIn ? (
          <div className="flex flex-col gap-2">
            <Link
              href="/auctions/new"
              onClick={closeMenu}
              className={buttonVariants({ size: 'lg', className: 'w-full' })}
            >
              New listing
            </Link>
            <form action={signOut}>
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
          </div>
        ) : (
          <div className="flex flex-col gap-2">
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
      </nav>
    </>
  );
}
