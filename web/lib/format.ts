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

// datum"2026-12-17T12:12:37.703Z" -> "Dec 17, 2026, 1:12 PM"
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return dateFormatter.format(date);
}
