import type { QuerySnapshot } from 'firebase/firestore';
import { describe, expect, it } from 'vitest';
import { SEED_ACCOUNTS } from '../data/seedAccounts';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { SEED_TRANSACTIONS } from '../data/seedTransactions';
import { SESSION_CLIENT_ID, parseWorkspaceSnapshot } from './cloudSync';

interface FakeDoc {
  id: string;
  data: Record<string, unknown>;
}

function createSnapshot(
  docs: FakeDoc[],
  metadata: { fromCache: boolean; hasPendingWrites: boolean } = {
    fromCache: false,
    hasPendingWrites: false,
  }
): QuerySnapshot {
  return {
    metadata,
    forEach(callback: (doc: { id: string; data: () => Record<string, unknown> }) => void) {
      docs.forEach((doc) => callback({ id: doc.id, data: () => doc.data }));
    },
  } as unknown as QuerySnapshot;
}

describe('parseWorkspaceSnapshot', () => {
  it('filters invalid records from cloud slices instead of trusting raw items', () => {
    const snapshot = createSnapshot([
      {
        id: 'accounts',
        data: {
          items: [
            SEED_ACCOUNTS[0],
            { ...SEED_ACCOUNTS[0], id: 'broken-account', currency: 'NOPE' },
          ],
        },
      },
      {
        id: 'transactions',
        data: {
          items: [
            SEED_TRANSACTIONS[0],
            { ...SEED_TRANSACTIONS[0], id: 'broken-tx', amount: 'lots' },
            { ...SEED_TRANSACTIONS[0], id: 'broken-date', date: '12/12/2026' },
          ],
        },
      },
      {
        id: 'categories',
        data: { items: 'not-an-array' },
      },
    ]);

    const result = parseWorkspaceSnapshot(snapshot, false);

    expect(result.accounts?.map((account) => account.id)).toEqual([SEED_ACCOUNTS[0].id]);
    expect(result.transactions?.map((tx) => tx.id)).toEqual([SEED_TRANSACTIONS[0].id]);
    expect(result.categories).toBeUndefined();
    expect(result.fromCache).toBe(false);
    expect(result.hasPendingWrites).toBe(false);
  });

  it('normalizes legacy and malformed cloud preferences', () => {
    const snapshot = createSnapshot([
      {
        id: 'preferences',
        data: {
          lang: 'xx',
          currency: 'THB',
          soundEnabled: 'yes',
          hapticEnabled: false,
          dailyReminderEnabled: true,
          dailyReminderTime: '08:00',
          theme: 'dark',
          monthlyBudget: { amount: -10, currency: 'THB' },
          unknownField: 'kept safely ignored',
        },
      },
    ]);

    const result = parseWorkspaceSnapshot(snapshot, false);
    const prefs = result.preferences!;

    expect(prefs.lang).toBeUndefined();
    expect(prefs.currency).toBe('THB');
    expect(prefs.soundEnabled).toBeUndefined();
    expect(prefs.hapticEnabled).toBe(false);
    expect(prefs.dailyReminderEnabled).toBe(true);
    expect(prefs.dailyReminderTime).toBe('08:00');
    expect(prefs.theme).toBe('obsidian');
    expect(prefs.mode).toBe('dark');
    expect(prefs.monthlyBudget).toBeUndefined();
    expect(prefs.paymentDetails).toBeUndefined();
  });

  it('validates cloud preferences with valid monthly budget and payment details', () => {
    const snapshot = createSnapshot([
      {
        id: 'preferences',
        data: {
          lang: 'my',
          currency: 'MMK',
          soundEnabled: false,
          dailyReminderEnabled: false,
          dailyReminderTime: '21:00',
          theme: 'mint-frost',
          mode: 'light',
          paymentDetails: {
            bankName: 'KBZ',
            accountNumber: '123',
            accountName: 'Pite',
            ewalletNote: 'KBZPay',
          },
          monthlyBudget: { amount: 250000, currency: 'MMK' },
        },
      },
    ]);

    const prefs = parseWorkspaceSnapshot(snapshot, false).preferences!;

    expect(prefs.lang).toBe('my');
    expect(prefs.currency).toBe('MMK');
    expect(prefs.soundEnabled).toBe(false);
    expect(prefs.theme).toBe('mint');
    expect(prefs.mode).toBe('light');
    expect(prefs.monthlyBudget).toEqual({ amount: 250000, currency: 'MMK' });
    expect(prefs.paymentDetails?.bankName).toBe('KBZ');
  });

  it('skips own echo docs when requested', () => {
    const snapshot = createSnapshot([
      {
        id: 'accounts',
        data: { items: SEED_ACCOUNTS, clientId: SESSION_CLIENT_ID },
      },
      {
        id: 'categories',
        data: { items: SEED_CATEGORIES, clientId: 'other-client' },
      },
    ]);

    const result = parseWorkspaceSnapshot(snapshot, true);

    expect(result.accounts).toBeUndefined();
    expect(result.categories).toEqual(SEED_CATEGORIES);
  });
});
