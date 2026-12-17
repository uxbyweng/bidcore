import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { MyBidCard } from '@/components/my-bid-card';
import { buttonVariants } from '@/components/ui/button';
import { ApiError, getMyBids } from '@/lib/api';
import { requireSignIn } from '@/lib/session';
import type { MyBid } from '@/lib/types';

export const metadata: Metadata = {
  title: 'My bids | BidCore',
};

export default async function MyBidsPage() {
  // gäste -> login
  await requireSignIn();

  let myBids: MyBid[];

  try {
    myBids = await getMyBids();
  } catch (error) {
    // api lehnt token ab (abgelaufen oder ungültig) -> cookie löschen + login
    if (error instanceof ApiError && error.status === 401) {
      redirect('/session-expired');
    }
    // alles andere (api aus, 500, ...) -> weiter an error.tsx
    throw error;
  }

  // einzahl / mehrzahl
  let countText = 'You have bid on ' + myBids.length + ' auctions';
  if (myBids.length === 1) {
    countText = 'You have bid on 1 auction';
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">My bids</h1>

      {myBids.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed p-8 text-center">
          <p className="text-muted-foreground">
            You haven&apos;t placed any bids yet
          </p>
          <Link href="/" className={buttonVariants({ className: 'mt-4' })}>
            Browse auctions
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-muted-foreground">{countText}</p>
          <ul className="mt-6 space-y-3">
            {myBids.map((myBid) => (
              <li key={myBid.id}>
                <MyBidCard myBid={myBid} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
