// hilfsfunktionen für die anzeige
// preise bleiben überall in cent und werden erst hier in euro umgewandelt

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'EUR',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

// cent umwandlung 13500 -> "€135.00"
export function formatPrice(cents: number): string {
  const euros = cents / 100;
  return priceFormatter.format(euros);
}

// datum "2026-12-17T12:12:37.703Z" -> "Dec 17, 2026, 1:12 PM"
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return dateFormatter.format(date);
}

// millisekunden -> "2d 4h 12m 05s"
export function formatTimeLeft(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);

  const days = Math.floor(totalSeconds / 86400); // 60 * 60 * 24
  const hours = Math.floor((totalSeconds % 86400) / 3600); // rest nach tagen
  const minutes = Math.floor((totalSeconds % 3600) / 60); // rest nach stunden
  const seconds = totalSeconds % 60; // rest nach minuten

  // sekunden immer zweistellig: 5 -> "05"
  const secondsText = String(seconds).padStart(2, '0');

  if (days > 0) {
    return days + 'd ' + hours + 'h ' + minutes + 'm ' + secondsText + 's';
  }
  if (hours > 0) {
    return hours + 'h ' + minutes + 'm ' + secondsText + 's';
  }
  return minutes + 'm ' + secondsText + 's';
}

// millisekunden -> kurze restzeit für karten: "3d", "1d 6h", "2h 14m", "18m", "Ended"
export function formatTimeLeftShort(ms: number): string {
  if (ms <= 0) {
    return 'Ended';
  }

  const totalMinutes = Math.floor(ms / 60000); // 1000 * 60

  const days = Math.floor(totalMinutes / 1440); // 60 * 24
  const hours = Math.floor((totalMinutes % 1440) / 60); // rest nach tagen
  const minutes = totalMinutes % 60; // rest nach stunden

  // ab einem tag: tage + stunden, bei vollen tagen ohne "0h"
  if (days > 0) {
    if (hours === 0) {
      return days + 'd';
    }
    return days + 'd ' + hours + 'h';
  }

  if (hours > 0) {
    return hours + 'h ' + minutes + 'm';
  }

  if (minutes > 0) {
    return minutes + 'm';
  }

  // die letzten sekunden
  return '< 1m';
}

// funktion zum texte kürzen: ("pixel_pete_the_collector", 12) -> "pixel_pete_t…"
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength) + '…';
}
