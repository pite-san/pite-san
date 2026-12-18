/**
 * Parses flexible user-entered amounts such as "50000", "25", "12.50",
 * "50,000" or "12,5". Returns NaN when the input is not a valid number.
 */
const BURMESE_DIGIT_MAP: Record<string, string> = {
  '၀': '0',
  '၁': '1',
  '၂': '2',
  '၃': '3',
  '၄': '4',
  '၅': '5',
  '၆': '6',
  '၇': '7',
  '၈': '8',
  '၉': '9',
};

export function parseAmountInput(raw: string): number {
  if (typeof raw !== 'string') return NaN;
  const trimmed = raw
    .replace(/[၀-၉]/g, (char) => BURMESE_DIGIT_MAP[char] ?? char)
    .trim()
    .replace(/\s+/g, '');
  if (!trimmed) return NaN;

  // Treat a single comma as a decimal separator (e.g. "12,50"), otherwise
  // treat commas as thousands separators (e.g. "50,000").
  const normalized = /^\d+,\d{1,2}$/.test(trimmed)
    ? trimmed.replace(',', '.')
    : trimmed.replace(/,/g, '');

  const value = Number(normalized);
  return Number.isFinite(value) ? value : NaN;
}
