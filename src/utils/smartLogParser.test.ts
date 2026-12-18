import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SEED_ACCOUNTS } from '../data/seedAccounts';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { parseSmartLog } from './smartLogParser';

const options = {
  accounts: SEED_ACCOUNTS,
  categories: SEED_CATEGORIES,
};

describe('parseSmartLog dates', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 18, 10, 30, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('defaults to today when no date is present', () => {
    const result = parseSmartLog('coffee 25k', options);

    expect(result.date).toBe('2026-12-18');
    expect(result.dateMatched).toBe(false);
    expect(result.amount).toBe(25000);
  });

  it('parses English relative dates', () => {
    const result = parseSmartLog('coffee 25k yesterday', options);

    expect(result.date).toBe('2026-12-17');
    expect(result.dateMatched).toBe(true);
  });

  it('parses English month-name dates', () => {
    const result = parseSmartLog('lunch 50000 on Dec 15', options);

    expect(result.date).toBe('2026-12-15');
    expect(result.dateMatched).toBe(true);
    expect(result.amount).toBe(50000);
  });

  it('parses Burmese relative dates and numerals', () => {
    const result = parseSmartLog('မနေ့က ကော်ဖီ ၂၅၀၀၀', options);

    expect(result.date).toBe('2026-12-17');
    expect(result.dateMatched).toBe(true);
    expect(result.amount).toBe(25000);
    expect(result.type).toBe('expense');
    expect(result.categoryId).toBe('cat-food');
  });

  it('parses keyboard-dictated Burmese digits and keywords', () => {
    const result = parseSmartLog('ထမင်း ၁၂၃၄၅ ကျပ်', options);

    expect(result.amount).toBe(12345);
    expect(result.type).toBe('expense');
    expect(result.categoryId).toBe('cat-food');
  });

  it('parses Burmese month-name dates', () => {
    const result = parseSmartLog('ထမင်း ၅၀၀၀၀ ဒီဇင်ဘာ ၁၅', options);

    expect(result.date).toBe('2026-12-15');
    expect(result.dateMatched).toBe(true);
    expect(result.amount).toBe(50000);
    expect(result.categoryId).toBe('cat-food');
  });

  it('parses explicit ISO dates', () => {
    const result = parseSmartLog('taxi 12.50 on 2026-11-03', options);

    expect(result.date).toBe('2026-11-03');
    expect(result.dateMatched).toBe(true);
    expect(result.amount).toBe(12.5);
  });

  it('parses explicit slash and dash dates with years', () => {
    expect(parseSmartLog('lunch 15/12/2025', options).date).toBe('2025-12-15');
    expect(parseSmartLog('lunch 15-12-2025', options).date).toBe('2025-12-15');
  });

  it('does not treat an explicit date as an amount', () => {
    const result = parseSmartLog('coffee on 15/12', options);

    expect(result.date).toBe('2026-12-15');
    expect(result.amount).toBeNull();
  });
});

describe('parseSmartLog gift extraction', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 18, 10, 30, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('extracts English gift entries as income from a standard account', () => {
    const result = parseSmartLog('Grace gave me 50k cash for nothing', options);

    expect(result.isGift).toBe(true);
    expect(result.giftMatched).toBe(true);
    expect(result.type).toBe('income');
    expect(result.amount).toBe(50000);
    expect(result.personName).toBe('Grace');
    expect(result.accountId).toBe('acc-cash');
    expect(result.categoryId).toBe('cat-gifts');
  });

  it('extracts Burmese gift entries', () => {
    const result = parseSmartLog('လက်ဆောင် ၁၀၀၀၀', options);

    expect(result.isGift).toBe(true);
    expect(result.giftMatched).toBe(true);
    expect(result.type).toBe('income');
    expect(result.amount).toBe(10000);
    expect(result.categoryId).toBe('cat-gifts');
    expect(result.accountId).toBe('acc-cash');
  });

  it('does not flag ordinary income as a gift', () => {
    const result = parseSmartLog('salary 5000000 bank', options);

    expect(result.isGift).toBe(false);
    expect(result.giftMatched).toBe(false);
    expect(result.type).toBe('income');
  });
});
