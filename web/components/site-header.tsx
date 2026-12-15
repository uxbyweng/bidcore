import Link from 'next/link';
import { signOut } from '@/app/login/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { getUsername } from '@/lib/session';
import Image from 'next/image';

export async function SiteHeader() {
  const username = await getUsername();

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-8">
        <Link
          href="/"
          aria-label="BidCore home"
          className="flex items-center gap-2 font-heading text-2xl font-extrabold tracking-tight"
        >
          <Image src="/icon.svg" alt="" width={32} height={32} />
          <span>
            Bid<span className="text-blood-orange-dark">Core</span>
          </span>
        </Link>

        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-3">
          {username ? (
            <>
              <Link
                href="/auctions/new"
                className={buttonVariants({ size: 'sm' })}
              >
                New listing
              </Link>
              <span className="text-sm text-muted-foreground">
                Signed in as{' '}
                <strong className="text-foreground">{username}</strong>
              </span>
              <form action={signOut}>
                <Button type="submit" variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Sign in
              </Link>
              <Link href="/register" className={buttonVariants({ size: 'sm' })}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
