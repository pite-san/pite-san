/**
 * Parses flexible user-entered amounts such as "50000", "25", "12.50",
 * "50,000" or "12,5". Returns NaN when the input is not a valid number.
 */
export function parseAmountInput(raw: string): number {
  if (typeof raw !== 'string') return NaN;
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return NaN;

  let normalized = trimmed;
  if (/^\d+,\d+$/.test(trimmed)) {
    // Treat a single comma as a decimal separator (e.g. "12,50")
    normalized = trimmed.replace(',', '.');
  } else {
    // Treat commas as thousands separators (e.g. "50,000")
    normalized = trimmed.replace(/,/g, '');
  }

  const value = Number(normalized);
  return Number.isFinite(value) ? value : NaN;
}
