import { describe, expect, it } from 'vitest';
import { SEED_SPLIT_BILLS } from '../data/seedSplitBills';
import type { Account, SplitParticipant } from '../types/finance';
import { getAccountBalanceInCurrency } from './accountHelpers';
import { computeParticipantShares } from './splitBillUtils';
import { syncAccountsForTransaction } from './transactionSync';

const participants = (count: number): SplitParticipant[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `p${index + 1}`,
    name: `Person ${index + 1}`,
    shareAmount: 0,
    paid: false,
  }));

describe('computeParticipantShares', () => {
  it('splits equally and assigns remainder cents deterministically', () => {
    const shares = computeParticipantShares(
      [{ id: 'i1', name: 'Bill', price: 100, assignedParticipantIds: [] }],
      participants(3),
      'equal',
      'IDR'
    );

    expect(shares.map((p) => p.shareAmount)).toEqual([34, 33, 33]);
    expect(shares.reduce((sum, p) => sum + p.shareAmount, 0)).toBe(100);
  });

  it('keeps cents exact for two-decimal currencies', () => {
    const shares = computeParticipantShares(
      [{ id: 'i1', name: 'Bill', price: 10, assignedParticipantIds: [] }],
      participants(3),
      'equal',
      'USD'
    );

    expect(shares.map((p) => p.shareAmount)).toEqual([3.34, 3.33, 3.33]);
    expect(shares.reduce((sum, p) => sum + p.shareAmount, 0)).toBeCloseTo(10, 2);
  });

  it('splits itemized bills by assigned participants and falls back to everyone', () => {
    const shares = computeParticipantShares(
      [
        { id: 'i1', name: 'Shared', price: 100, assignedParticipantIds: ['p1', 'p2'] },
        { id: 'i2', name: 'Everyone', price: 50, assignedParticipantIds: [] },
        {
          id: 'i3',
          name: 'Stale assignee',
          price: 30,
          assignedParticipantIds: ['missing'],
        },
      ],
      participants(3),
      'itemized',
      'IDR'
    );

    expect(shares.map((p) => p.shareAmount)).toEqual([77, 77, 26]);
    expect(shares.reduce((sum, p) => sum + p.shareAmount, 0)).toBe(180);
  });

  it('clamps negative prices and ignores unknown assignees', () => {
    const shares = computeParticipantShares(
      [{ id: 'i1', name: 'Bad', price: -50, assignedParticipantIds: ['missing'] }],
      participants(2),
      'itemized',
      'USD'
    );

    expect(shares.map((p) => p.shareAmount)).toEqual([0, 0]);
  });

  it('matches the seeded split bill totals', () => {
    const bill = SEED_SPLIT_BILLS[0];
    const shares = computeParticipantShares(
      bill.items,
      bill.participants,
      bill.splitMode,
      bill.currency
    );
    const byId = Object.fromEntries(shares.map((p) => [p.id, p.shareAmount]));

    expect(byId['sp-me']).toBe(110000);
    expect(byId['sp-grace']).toBe(155000);
    expect(byId['sp-kevin']).toBe(155000);
    expect(shares.reduce((sum, p) => sum + p.shareAmount, 0)).toBe(bill.totalAmount);
  });
});

describe('settlement math', () => {
  const baseAccounts: Account[] = [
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

  it('settles a partner share to zero and credits the receiving account', () => {
    const settlement = {
      id: 'tx-repay-1',
      type: 'transfer' as const,
      amount: 155000,
      currency: 'IDR' as const,
      accountId: 'acc-grace',
      toAccountId: 'acc-cash',
      categoryId: 'cat-gifts',
      note: 'Split bill settled',
      date: '2026-12-18',
      createdAt: '2026-12-18T10:00:00.000Z',
    };

    const updated = syncAccountsForTransaction(baseAccounts, settlement, 1);
    const partner = updated.find((account) => account.id === 'acc-grace')!;
    const cash = updated.find((account) => account.id === 'acc-cash')!;

    expect(getAccountBalanceInCurrency(partner, 'IDR')).toBe(0);
    expect(cash.balance).toBe(1155000);
    expect(partner.partnerEntries).toHaveLength(2);
    expect(partner.partnerEntries?.[1]).toMatchObject({
      type: 'repayment_received',
      netDelta: -155000,
      linkedTransactionId: 'tx-repay-1',
    });
  });

  it('reverses settlement cleanly when the transaction is deleted', () => {
    const settlement = {
      id: 'tx-repay-2',
      type: 'transfer' as const,
      amount: 155000,
      currency: 'IDR' as const,
      accountId: 'acc-grace',
      toAccountId: 'acc-cash',
      categoryId: 'cat-gifts',
      note: 'Split bill settled',
      date: '2026-12-18',
      createdAt: '2026-12-18T10:00:00.000Z',
    };

    const applied = syncAccountsForTransaction(baseAccounts, settlement, 1);
    const reverted = syncAccountsForTransaction(applied, settlement, -1);
    const partner = reverted.find((account) => account.id === 'acc-grace')!;
    const cash = reverted.find((account) => account.id === 'acc-cash')!;

    expect(getAccountBalanceInCurrency(partner, 'IDR')).toBe(155000);
    expect(cash.balance).toBe(1000000);
    expect(partner.partnerEntries).toHaveLength(1);
  });
});
