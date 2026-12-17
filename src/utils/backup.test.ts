import { describe, expect, it } from 'vitest';
import { DEFAULT_PAYMENT_DETAILS, SEED_SPLIT_BILLS } from '../data/seedSplitBills';
import { SEED_ACCOUNTS } from '../data/seedAccounts';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { SEED_TRANSACTIONS } from '../data/seedTransactions';
import { parseBackupJson } from './backup';

function validBackup() {
  return {
    app: 'Pite San (ပိုက်ဆံ)',
    version: '1.0.0',
    exportedAt: '2026-12-18T10:00:00.000Z',
    accounts: SEED_ACCOUNTS,
    transactions: SEED_TRANSACTIONS,
    splitBills: SEED_SPLIT_BILLS,
    categories: SEED_CATEGORIES,
    profile: { username: 'Pite', phone: '', email: 'pite@example.com' },
    preferences: {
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
    },
  };
}

describe('parseBackupJson', () => {
  it('accepts a valid exported backup file', () => {
    const result = parseBackupJson(JSON.stringify(validBackup()));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.backup.accounts).toHaveLength(SEED_ACCOUNTS.length);
      expect(result.backup.transactions).toHaveLength(SEED_TRANSACTIONS.length);
      expect(result.backup.preferences.theme).toBe('alabaster');
    }
  });

  it('rejects malformed JSON', () => {
    const result = parseBackupJson('{not json');

    expect(result).toEqual({ ok: false, error: 'File is not valid JSON.' });
  });

  it('rejects JSON that does not match the backup schema', () => {
    const missingFields = parseBackupJson(JSON.stringify({ hello: 'world' }));
    expect(missingFields.ok).toBe(false);

    const badBackup = validBackup();
    badBackup.transactions = [{ ...SEED_TRANSACTIONS[0], amount: -50 }] as typeof SEED_TRANSACTIONS;
    const badTransaction = parseBackupJson(JSON.stringify(badBackup));
    expect(badTransaction.ok).toBe(false);
    if (!badTransaction.ok) {
      expect(badTransaction.error).toContain('transactions.0.amount');
    }
  });

  it('rejects invalid preference values before restore', () => {
    const backup = validBackup();
    backup.preferences.currency = 'GBP' as typeof backup.preferences.currency;

    const result = parseBackupJson(JSON.stringify(backup));

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('preferences.currency');
    }
  });
});
