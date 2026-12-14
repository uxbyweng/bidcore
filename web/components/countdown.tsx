'use client';

import { useEffect, useState } from 'react';
import { formatTimeLeft } from '@/lib/format';

type CountdownProps = {
  endsAt: string;
};

export function Countdown({ endsAt }: CountdownProps) {
  const endTime = new Date(endsAt).getTime();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // jede sekunde aktualisieren
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    // aufräumen, wenn komponente verschwindet (z.b. andere seite)
    return () => {
      clearInterval(timer);
    };
  }, []);

  const msLeft = endTime - now;

  if (msLeft <= 0) {
    return <span>Auction ended</span>;
  }

  return <span suppressHydrationWarning>{formatTimeLeft(msLeft)}</span>;
}
