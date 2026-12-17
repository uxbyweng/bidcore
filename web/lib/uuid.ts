// uuid: 8-4-4-4-12 zeichen aus 0-9 und a-f
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ist der text eine gültige uuid?
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
