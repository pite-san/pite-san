import { describe, expect, it } from 'vitest';
import { parseAmountInput } from './parseAmount';

describe('parseAmountInput', () => {
  it('parses plain and grouped numbers', () => {
    expect(parseAmountInput('50000')).toBe(50000);
    expect(parseAmountInput('50,000')).toBe(50000);
    expect(parseAmountInput('12.50')).toBe(12.5);
    expect(parseAmountInput('12,5')).toBe(12.5);
  });

  it('parses Burmese Unicode digits', () => {
    expect(parseAmountInput('၂၅၀၀၀')).toBe(25000);
    expect(parseAmountInput('၁၂.၅')).toBe(12.5);
    expect(parseAmountInput('၁,၀၀၀')).toBe(1000);
    expect(parseAmountInput('၁၂,၅')).toBe(12.5);
  });

  it('returns NaN for empty or invalid input', () => {
    expect(parseAmountInput('')).toBeNaN();
    expect(parseAmountInput('   ')).toBeNaN();
    expect(parseAmountInput('abc')).toBeNaN();
  });
});
