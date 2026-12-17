import { describe, expect, it } from 'vitest';
import { CURRENCIES, convertCurrency, formatCurrency } from './currency';

describe('convertCurrency', () => {
  it('returns the same amount when currencies match', () => {
    expect(convertCurrency(1234.56, 'USD', 'USD')).toBe(1234.56);
  });

  it('converts between currencies using USD-based rates', () => {
    expect(convertCurrency(10, 'USD', 'IDR')).toBeCloseTo(160000, 6);
    expect(convertCurrency(160000, 'IDR', 'USD')).toBeCloseTo(10, 6);
    expect(convertCurrency(210000, 'MMK', 'THB')).toBeCloseTo(3450, 6);
  });

  it('round-trips within floating point tolerance', () => {
    const usd = 19.99;
    const eur = convertCurrency(usd, 'USD', 'EUR');
    expect(convertCurrency(eur, 'EUR', 'USD')).toBeCloseTo(usd, 10);
  });

  it('uses the shared rate table for every supported currency', () => {
    for (const meta of Object.values(CURRENCIES)) {
      expect(meta.rateFromUSD).toBeGreaterThan(0);
      expect(Number.isFinite(convertCurrency(100, meta.code, 'USD'))).toBe(true);
    }
  });
});

describe('formatCurrency rounding', () => {
  it('rounds zero-decimal currencies to whole units', () => {
    expect(formatCurrency(1234.4, 'IDR')).toBe('Rp 1,234');
    expect(formatCurrency(1234.5, 'IDR')).toBe('Rp 1,235');
    expect(formatCurrency(1234.5, 'MMK')).toBe('Ks 1,235');
  });

  it('rounds two-decimal currencies to cents', () => {
    expect(formatCurrency(12.344, 'USD')).toBe('$12.34');
    expect(formatCurrency(12.346, 'EUR')).toBe('€12.35');
  });

  it('formats negative values, plus signs and compact amounts', () => {
    expect(formatCurrency(-1234.6, 'IDR')).toBe('-Rp 1,235');
    expect(formatCurrency(12.346, 'USD', { showPlus: true })).toBe('+$12.35');
    expect(formatCurrency(1500000, 'IDR', { compact: true })).toBe('Rp 1.5M');
  });
});
