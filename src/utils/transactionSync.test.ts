import { describe, expect, it } from 'vitest';
import type { Account, Transaction } from '../types/finance';
import { getAccountBalanceInCurrency } from './accountHelpers';
import {
  applyTransactionEditToAccounts,
  syncAccountsForTransaction,
} from './transactionSync';

const makeAccounts = (): Account[] => [
  {
    id: 'acc-cash',
    name: 'Cash',
    kind: 'standard',
    category: 'cash',
    icon: 'banknote',
    accent: 'emerald',
    balance: 1000000,
    currency: 'IDR',
    updatedAt: '2026-12-15T00:00:00.000Z',
  },
  {
    id: 'acc-grace',
    name: 'Grace',
    kind: 'partner',
    category: 'partner',
    icon: 'heart-handshake',
    accent: 'rose',
    balance: 0,
    currency: 'IDR',
    updatedAt: '2026-12-15T00:00:00.000Z',
    partnerEntries: [
      {
        id: 'pe-1',
        type: 'shared_you_paid',
        netDelta: 155000,
        currency: 'IDR',
        note: 'Dinner share',
        date: '2026-12-15',
      },
    ],
  },
];

const giftIncome = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: 'tx-gift-1',
  type: 'income',
  amount: 50000,
  currency: 'IDR',
  accountId: 'acc-cash',
  categoryId: 'cat-gifts',
  note: 'Gift from Grace',
  date: '2026-12-18',
  createdAt: '2026-12-18T10:00:00.000Z',
  isGift: true,
  personName: 'Grace',
  ...overrides,
});

describe('gift transactions and partner balances', () => {
  it('credits a standard account without touching partner ledgers', () => {
    const accounts = makeAccounts();
    const updated = syncAccountsForTransaction(accounts, giftIncome(), 1);

    expect(updated.find((a) => a.id === 'acc-cash')?.balance).toBe(1050000);
    expect(updated.find((a) => a.id === 'acc-grace')?.partnerEntries).toEqual(
      accounts.find((a) => a.id === 'acc-grace')?.partnerEntries
    );
    expect(
      getAccountBalanceInCurrency(
        updated.find((a) => a.id === 'acc-grace')!,
        'IDR'
      )
    ).toBe(155000);
  });

  it('never creates a partner ledger entry for a gift linked to a partner account', () => {
    const accounts = makeAccounts();
    const malformedGift = giftIncome({ accountId: 'acc-grace' });

    const applied = syncAccountsForTransaction(accounts, malformedGift, 1);
    const reverted = syncAccountsForTransaction(accounts, malformedGift, -1);

    expect(applied.find((a) => a.id === 'acc-grace')?.partnerEntries).toEqual(
      accounts.find((a) => a.id === 'acc-grace')?.partnerEntries
    );
    expect(reverted.find((a) => a.id === 'acc-grace')?.partnerEntries).toEqual(
      accounts.find((a) => a.id === 'acc-grace')?.partnerEntries
    );
    expect(applied.find((a) => a.id === 'acc-cash')?.balance).toBe(1000000);
  });

  it('keeps partner balances untouched when editing a gift entry', () => {
    const accounts = makeAccounts();
    const previous = giftIncome({ accountId: 'acc-grace' });
    const next = giftIncome({ amount: 75000, accountId: 'acc-grace' });

    const updated = applyTransactionEditToAccounts(accounts, previous, next);
    expect(updated.find((a) => a.id === 'acc-grace')?.partnerEntries).toEqual(
      accounts.find((a) => a.id === 'acc-grace')?.partnerEntries
    );
  });
});
