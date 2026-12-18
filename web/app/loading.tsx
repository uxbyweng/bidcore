import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <main className="page-container py-8">
      <h1 className="text-3xl font-bold">BidCore</h1>
      <p className="mt-2 text-muted-foreground">Raise your paddle.</p>

      <div role="status" className="mt-8">
        {/* nur für screenreader sichtbar */}
        <span className="sr-only">Loading auctions…</span>

        <ul className="card-grid" aria-hidden="true">
          <li>
            <Skeleton className="h-96 rounded-2xl" />
          </li>
          <li>
            <Skeleton className="h-96 rounded-2xl" />
          </li>
          <li>
            <Skeleton className="h-96 rounded-2xl" />
          </li>
        </ul>
      </div>
    </main>
  );
}
