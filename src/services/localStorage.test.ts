import { describe, expect, it } from 'vitest';
import { SEED_ACCOUNTS } from '../data/seedAccounts';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { SEED_SPLIT_BILLS, DEFAULT_PAYMENT_DETAILS } from '../data/seedSplitBills';
import { SEED_TRANSACTIONS } from '../data/seedTransactions';
import {
  EMPTY_PROFILE,
  STORAGE_ACCOUNTS_KEY,
  STORAGE_CATEGORIES_KEY,
  STORAGE_CURRENCY_KEY,
  STORAGE_LANG_KEY,
  STORAGE_MODE_KEY,
  STORAGE_MONTHLY_BUDGET_KEY,
  STORAGE_PAYMENT_DETAILS_KEY,
  STORAGE_PROFILE_KEY,
  STORAGE_SCHEMA_VERSION,
  STORAGE_SCHEMA_VERSION_KEY,
  STORAGE_SPLIT_BILLS_KEY,
  STORAGE_THEME_KEY,
  STORAGE_TRANSACTIONS_KEY,
  clearLocalWorkspaceStorage,
  loadInitialAccounts,
  loadInitialCategories,
  loadInitialColorMode,
  loadInitialCurrency,
  loadInitialLang,
  loadInitialMonthlyBudget,
  loadInitialPaymentDetails,
  loadInitialProfile,
  loadInitialSplitBills,
  loadInitialTheme,
  loadInitialTransactions,
  persistTransactions,
  persistWorkspaceToLocalStorage,
  runStorageMigrations,
  type LocalWorkspaceState,
} from './localStorage';

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.has(key) ? (data.get(key) as string) : null;
    },
    key(index: number) {
      return Array.from(data.keys())[index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, String(value));
    },
  };
}

describe('localStorage loaders with Zod validation', () => {
  it('falls back to seeds when stored JSON is corrupted', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_ACCOUNTS_KEY, '{not valid json');
    storage.setItem(STORAGE_TRANSACTIONS_KEY, JSON.stringify({ nope: true }));
    storage.setItem(STORAGE_CATEGORIES_KEY, '42');
    storage.setItem(STORAGE_SPLIT_BILLS_KEY, 'null');

    expect(loadInitialAccounts(storage)).toEqual(SEED_ACCOUNTS);
    expect(loadInitialTransactions(storage)).toEqual(SEED_TRANSACTIONS);
    expect(loadInitialCategories(storage)).toEqual(SEED_CATEGORIES);
    expect(loadInitialSplitBills(storage)).toEqual(SEED_SPLIT_BILLS);
  });

  it('keeps valid records and drops malformed ones from arrays', () => {
    const storage = createMemoryStorage();
    storage.setItem(
      STORAGE_ACCOUNTS_KEY,
      JSON.stringify([
        SEED_ACCOUNTS[0],
        { ...SEED_ACCOUNTS[0], id: 'bad-account', currency: 'XYZ', balance: 'lots' },
      ])
    );
    storage.setItem(
      STORAGE_TRANSACTIONS_KEY,
      JSON.stringify([
        SEED_TRANSACTIONS[0],
        { ...SEED_TRANSACTIONS[0], id: 'bad-tx', amount: -5 },
        { ...SEED_TRANSACTIONS[0], id: 'bad-date', date: 'yesterday' },
      ])
    );

    expect(loadInitialAccounts(storage).map((a) => a.id)).toEqual([SEED_ACCOUNTS[0].id]);
    expect(loadInitialTransactions(storage).map((t) => t.id)).toEqual([SEED_TRANSACTIONS[0].id]);
  });

  it('validates scalar preferences and profile fields', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_LANG_KEY, 'fr');
    storage.setItem(STORAGE_CURRENCY_KEY, 'GBP');
    storage.setItem(STORAGE_THEME_KEY, 'neon');
    storage.setItem(STORAGE_MODE_KEY, 'sepia');
    storage.setItem(STORAGE_PROFILE_KEY, JSON.stringify({ username: 42, phone: '+1' }));
    storage.setItem(STORAGE_PAYMENT_DETAILS_KEY, JSON.stringify({ bankName: 'KBZ' }));
    storage.setItem(STORAGE_MONTHLY_BUDGET_KEY, JSON.stringify({ amount: -1, currency: 'IDR' }));

    expect(loadInitialLang(storage)).toBe('en');
    expect(loadInitialCurrency(storage)).toBe('IDR');
    expect(loadInitialTheme(storage)).toBe('alabaster');
    expect(loadInitialColorMode(storage)).toBe('light');
    expect(loadInitialProfile(storage)).toEqual({ ...EMPTY_PROFILE, phone: '+1' });
    expect(loadInitialPaymentDetails(storage)).toEqual({
      ...DEFAULT_PAYMENT_DETAILS,
      bankName: 'KBZ',
    });
    expect(loadInitialMonthlyBudget(storage)).toBeNull();
  });

  it('accepts valid preference values', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_LANG_KEY, 'my');
    storage.setItem(STORAGE_CURRENCY_KEY, 'MMK');
    storage.setItem(STORAGE_THEME_KEY, 'mint');
    storage.setItem(STORAGE_MODE_KEY, 'dark');
    storage.setItem(
      STORAGE_PROFILE_KEY,
      JSON.stringify({ username: 'Pite', phone: '0912', email: 'p@example.com' })
    );
    storage.setItem(
      STORAGE_MONTHLY_BUDGET_KEY,
      JSON.stringify({ amount: 500000, currency: 'MMK' })
    );

    expect(loadInitialLang(storage)).toBe('my');
    expect(loadInitialCurrency(storage)).toBe('MMK');
    expect(loadInitialTheme(storage)).toBe('mint');
    expect(loadInitialColorMode(storage)).toBe('dark');
    expect(loadInitialProfile(storage)).toEqual({
      username: 'Pite',
      phone: '0912',
      email: 'p@example.com',
    });
    expect(loadInitialMonthlyBudget(storage)).toEqual({
      amount: 500000,
      currency: 'MMK',
    });
  });
});

describe('storage schema migrations', () => {
  it('migrates legacy theme tokens and records the schema version', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_THEME_KEY, 'dark');

    expect(runStorageMigrations(storage)).toBe(STORAGE_SCHEMA_VERSION);
    expect(storage.getItem(STORAGE_THEME_KEY)).toBe('obsidian');
    expect(storage.getItem(STORAGE_MODE_KEY)).toBe('dark');
    expect(storage.getItem(STORAGE_SCHEMA_VERSION_KEY)).toBe('1');
    expect(loadInitialTheme(storage)).toBe('obsidian');
    expect(loadInitialColorMode(storage)).toBe('dark');
  });

  it('normalizes all legacy theme aliases', () => {
    const aliases: Array<[string, string]> = [
      ['light', 'alabaster'],
      ['kyat-gold', 'gold'],
      ['mint-frost', 'mint'],
    ];
    for (const [legacy, expected] of aliases) {
      const storage = createMemoryStorage();
      storage.setItem(STORAGE_THEME_KEY, legacy);
      runStorageMigrations(storage);
      expect(loadInitialTheme(storage)).toBe(expected);
    }
  });

  it('does not downgrade or overwrite data from a newer schema version', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_SCHEMA_VERSION_KEY, '99');
    storage.setItem(STORAGE_THEME_KEY, 'dark');

    expect(runStorageMigrations(storage)).toBe(99);
    expect(storage.getItem(STORAGE_THEME_KEY)).toBe('dark');
    expect(storage.getItem(STORAGE_SCHEMA_VERSION_KEY)).toBe('99');
  });
});

describe('localStorage persistence', () => {
  const state: LocalWorkspaceState = {
    accounts: SEED_ACCOUNTS,
    transactions: SEED_TRANSACTIONS,
    categories: SEED_CATEGORIES,
    splitBills: SEED_SPLIT_BILLS,
    lang: 'en',
    currency: 'IDR',
    soundEnabled: true,
    hapticEnabled: true,
    dailyReminderEnabled: true,
    dailyReminderTime: '20:30',
    paymentDetails: DEFAULT_PAYMENT_DETAILS,
    theme: 'alabaster',
    mode: 'light',
    monthlyBudget: { amount: 1000000, currency: 'IDR' },
  };

  it('writes validated slices and the schema version', () => {
    const storage = createMemoryStorage();
    persistWorkspaceToLocalStorage(
      state,
      { username: 'Pite', phone: '', email: 'p@example.com' },
      storage
    );

    expect(storage.getItem(STORAGE_SCHEMA_VERSION_KEY)).toBe('1');
    expect(JSON.parse(storage.getItem(STORAGE_ACCOUNTS_KEY) ?? '[]')).toEqual(SEED_ACCOUNTS);
    expect(loadInitialTransactions(storage)).toEqual(SEED_TRANSACTIONS);
    expect(loadInitialMonthlyBudget(storage)).toEqual({
      amount: 1000000,
      currency: 'IDR',
    });
  });

  it('refuses to persist invalid slice payloads', () => {
    const storage = createMemoryStorage();
    const valid = JSON.stringify(SEED_TRANSACTIONS);
    storage.setItem(STORAGE_TRANSACTIONS_KEY, valid);

    persistTransactions([{ ...SEED_TRANSACTIONS[0], id: 'bad', amount: -1 }], storage);

    expect(storage.getItem(STORAGE_TRANSACTIONS_KEY)).toBe(valid);
  });

  it('clears only app-owned keys', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_ACCOUNTS_KEY, '[]');
    storage.setItem(STORAGE_LANG_KEY, 'en');
    storage.setItem('other-app:key', 'keep');

    clearLocalWorkspaceStorage(storage);

    expect(storage.getItem(STORAGE_ACCOUNTS_KEY)).toBeNull();
    expect(storage.getItem(STORAGE_LANG_KEY)).toBeNull();
    expect(storage.getItem('other-app:key')).toBe('keep');
  });
});
