import Image from 'next/image';
import Link from 'next/link';
import { signOut } from '@/app/login/actions';
import { ThemeToggle } from '@/components/theme-toggle';
import { MobileMenu } from '@/components/mobile-menu';
import { DesktopNavLinks } from '@/components/desktop-nav-links';
import { Button, buttonVariants } from '@/components/ui/button';
import { truncateText } from '@/lib/format';
import { getUsername } from '@/lib/session';

export async function SiteHeader() {
  const username = await getUsername();

  // lange namen nach 12 zeichen kürzen
  let shortName = '';
  if (username) {
    shortName = truncateText(username, 12);
  }

  return (
    // relative: das mobile menü klappt direkt unter dem header auf
    <header className="relative border-b bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-8">
        {/* logo: icon + wordmark, "Core" in orange */}
        <Link
          href="/"
          aria-label="BidCore home"
          className="flex shrink-0 items-center gap-2 font-heading text-xl font-extrabold tracking-tight sm:text-2xl"
        >
          <Image src="/icon.svg" alt="" width={32} height={32} />
          <span>
            Bid<span className="text-primary-text">Core</span>
          </span>
        </Link>

        {/* navi + theme-button (der button nur einmal für alle breiten) */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {/* desktop navi */}
          <nav aria-label="Main" className="hidden items-center gap-5 md:flex">
            {username ? (
              <>
                <DesktopNavLinks signedIn={true} />
                {/* zweizeilig wie mobil, spart platz */}
                <p className="text-xs leading-tight text-muted-foreground">
                  Signed in as
                  <strong
                    className="block text-sm text-foreground"
                    title={username}
                  >
                    {shortName}
                  </strong>
                </p>
                <form action={signOut}>
                  <Button type="submit" variant="outline" size="sm">
                    Sign out
                  </Button>
                </form>
              </>
            ) : (
              <>
                <DesktopNavLinks signedIn={false} />
                <Link
                  href="/login"
                  className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ size: 'sm' })}
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>

          <ThemeToggle />

          {/* mobile navi */}
          <div className="flex min-w-0 items-center gap-2 md:hidden">
            {username && (
              <p className="min-w-0 text-right text-xs leading-tight text-muted-foreground">
                Signed in as
                <strong
                  className="block truncate text-sm text-foreground"
                  title={username}
                >
                  {shortName}
                </strong>
              </p>
            )}
            <MobileMenu signedIn={username !== null} />
          </div>
        </div>
      </div>
    </header>
  );
}
