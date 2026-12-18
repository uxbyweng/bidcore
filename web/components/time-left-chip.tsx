'use client';

import { useEffect, useState } from 'react';
import { formatTimeLeftShort } from '@/lib/format';
import { cn } from '@/lib/utils';

type TimeLeftChipProps = {
  endsAt: string;
  endText: string; // "Ends Dec 20, 2026, 12:41 PM", kommt fertig von der karte
};

const ONE_HOUR = 60 * 60 * 1000;

export function TimeLeftChip({ endsAt, endText }: TimeLeftChipProps) {
  const endTime = new Date(endsAt).getTime();

  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // jede sekunde aktualisieren, damit "Ended" pünktlich kommt
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    // aufräumen, wenn die karte verschwindet
    return () => {
      clearInterval(timer);
    };
  }, []);

  const msLeft = endTime - now;
  const isOpen = msLeft > 0;
  const endingSoon = isOpen && msLeft < ONE_HOUR;

  // farben: normal neutral, unter 1 stunde orange mit pulsierendem punkt
  let textColor = 'text-foreground';
  let dotColor = 'bg-muted-foreground';
  if (endingSoon) {
    textColor = 'text-primary-text';
    dotColor = 'bg-primary-text animate-pulse motion-reduce:animate-none';
  }

  return (
    <time
      dateTime={endsAt}
      title={endText}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-mono text-sm font-medium',
        textColor,
      )}
    >
      {/* punkt nur bei offenen auktionen, rein dekorativ */}
      {isOpen && (
        <span
          aria-hidden="true"
          className={cn('size-2 rounded-full', dotColor)}
        />
      )}
      <span suppressHydrationWarning>{formatTimeLeftShort(msLeft)}</span>
      {/* genaues datum für screenreader */}
      <span className="sr-only">, {endText}</span>
    </time>
  );
}
