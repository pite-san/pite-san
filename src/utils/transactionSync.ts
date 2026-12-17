import { Account, PartnerEntryType, PartnerLedgerEntry, Transaction } from '../types/finance';
import { convertCurrency } from './currency';

function getPartnerEntryId(txId: string, role: 'primary' | 'target') {
  return `txlink-${txId}-${role}`;
}

function applyDeltaToAccount(
  account: Account,
  tx: Transaction,
  signedAmountInTxCurrency: number,
  direction: 1 | -1,
  role: 'primary' | 'target',
  counterpartyName?: string
): Account {
  const now = new Date().toISOString();

  if (account.kind === 'partner') {
    // Gifts are never debts: even if a stale/imported transaction points at a
    // partner account, never write a partner ledger entry for it.
    if (tx.isGift) {
      return account;
    }

    const entryId = getPartnerEntryId(tx.id, role);
    const existingEntries = account.partnerEntries ?? [];

    if (direction === -1) {
      return {
        ...account,
        partnerEntries: existingEntries.filter((entry) => entry.id !== entryId),
        updatedAt: now,
      };
    }

    let entryType: PartnerEntryType = 'adjustment';
    if (tx.type === 'transfer') {
      entryType = signedAmountInTxCurrency >= 0 ? 'lent' : 'repayment_received';
    } else if (tx.type === 'expense') {
      entryType = 'borrowed';
    } else if (tx.type === 'income') {
      entryType = 'repayment_sent';
    }

    const notePrefix = counterpartyName ? `${counterpartyName} · ` : '';
    const newEntry: PartnerLedgerEntry = {
      id: entryId,
      type: entryType,
      netDelta: signedAmountInTxCurrency,
      currency: tx.currency,
      note: tx.note ? `${notePrefix}${tx.note}` : `${notePrefix}${tx.type}`,
      date: tx.date,
      linkedTransactionId: tx.id,
    };

    return {
      ...account,
      partnerEntries: [...existingEntries.filter((e) => e.id !== entryId), newEntry],
      updatedAt: now,
    };
  }

  // Standard account: update native balance directly
  const deltaInAccountCurrency =
    convertCurrency(signedAmountInTxCurrency, tx.currency, account.currency) * direction;

  return {
    ...account,
    balance: account.balance + deltaInAccountCurrency,
    updatedAt: now,
  };
}

export function syncAccountsForTransaction(
  accounts: Account[],
  tx: Transaction,
  direction: 1 | -1
): Account[] {
  const fromAccount = accounts.find((a) => a.id === tx.accountId);
  const toAccount = tx.toAccountId
    ? accounts.find((a) => a.id === tx.toAccountId)
    : undefined;

  return accounts.map((acc) => {
    if (tx.type === 'expense' && acc.id === tx.accountId) {
      return applyDeltaToAccount(acc, tx, -tx.amount, direction, 'primary');
    }

    if (tx.type === 'income' && acc.id === tx.accountId) {
      return applyDeltaToAccount(acc, tx, tx.amount, direction, 'primary');
    }

    if (tx.type === 'transfer') {
      if (acc.id === tx.accountId) {
        return applyDeltaToAccount(
          acc,
          tx,
          -tx.amount,
          direction,
          'primary',
          toAccount?.name
        );
      }
      if (tx.toAccountId && acc.id === tx.toAccountId) {
        return applyDeltaToAccount(
          acc,
          tx,
          tx.amount,
          direction,
          'target',
          fromAccount?.name
        );
      }
    }

    return acc;
  });
}

export function applyTransactionEditToAccounts(
  accounts: Account[],
  previousTx: Transaction,
  nextTx: Transaction
): Account[] {
  const reverted = syncAccountsForTransaction(accounts, previousTx, -1);
  return syncAccountsForTransaction(reverted, nextTx, 1);
}
