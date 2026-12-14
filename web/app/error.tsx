'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

// anzeige bei page.tsx fehler oder api/server down
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    // zeige fehler in console
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-3xl p-8 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">
        We couldnt load this page. The auction service may be temporarily
        unavailable.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
