import Link from 'next/link';
import { signOut } from '@/app/login/actions';
import { Button, buttonVariants } from '@/components/ui/button';
import { getUsername } from '@/lib/session';

export async function SiteHeader() {
  const username = await getUsername();

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-8 py-4">
        <Link
          href="/"
          aria-label="BidCore home"
          className="font-heading text-2xl font-extrabold tracking-tight"
        >
          Bid<span className="text-blood-orange-dark">Core</span>
        </Link>

        <nav aria-label="Account" className="flex items-center gap-3">
          {username ? (
            <>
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
