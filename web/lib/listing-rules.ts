// prüfregeln für das formular "sell an item"
// angelehnt an die api (src/auctions/dto/create-auction.dto.ts)

export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;

// "19", "19.9", "19,99"
export const PRICE_PATTERN = /^\d+([.,]\d{1,2})?$/;

// rückgabe: true = ok, text = error
type RuleResult = true | string;

// pflichtfeld mit maximaler länge (titel, beschreibung)
export function checkText(
  value: string,
  fieldName: string,
  maxLength: number,
): RuleResult {
  const text = value.trim();

  if (text === '') {
    return fieldName + ' is required';
  }
  if (text.length > maxLength) {
    return fieldName + ' can be at most ' + maxLength + ' characters';
  }
  return true;
}

// startpreis in euro: "19.99", "19
export function checkPrice(value: string): RuleResult {
  const text = value.trim();

  if (text === '') {
    return 'Starting price is required';
  }

  if (!PRICE_PATTERN.test(text)) {
    return 'Enter a price like 19.99';
  }

  const euros = Number(text.replace(',', '.'));
  if (euros < 0.01) {
    return 'Starting price must be at least €0.01';
  }
  return true;
}

// enddatum aus <input type="datetime-local">, z. b. "2026-12-24T18:00"
// optional: leer ist erlaubt (dann setzt die api +3 tage)
export function checkEndDate(
  value: string,
  now: Date = new Date(),
): RuleResult {
  if (value === '') {
    return true;
  }

  const endDate = new Date(value);
  if (Number.isNaN(endDate.getTime())) {
    return 'Enter a valid date';
  }
  if (endDate <= now) {
    return 'End date must be in the future';
  }
  return true;
}

// euro startpreis in cent umrechnen: "19,99" -> 1999
export function toCents(value: string): number {
  const text = value.trim().replace(',', '.');
  const euros = Number(text);

  return Math.round(euros * 100);
}
