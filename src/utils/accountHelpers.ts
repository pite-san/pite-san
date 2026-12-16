import { Account, CurrencyCode, Language } from '../types/finance';
import { Translations } from '../i18n/translations';
import { convertCurrency } from './currency';

export function getAccountDisplayName(account: Account, t: Translations): string {
  if (account.defaultNameKey === 'cash' && account.name.toLowerCase() === 'cash') {
    return t.defaultNames.cash;
  }
  if (account.defaultNameKey === 'bank' && account.name.toLowerCase() === 'bank') {
    return t.defaultNames.bank;
  }
  return account.name;
}

export function getAccountBalanceInCurrency(
  account: Account,
  targetCurrency: CurrencyCode
): number {
  if (account.kind === 'partner' && account.partnerEntries) {
    return account.partnerEntries.reduce(
      (sum, entry) => sum + convertCurrency(entry.netDelta, entry.currency, targetCurrency),
      0
    );
  }
  return convertCurrency(account.balance, account.currency, targetCurrency);
}

export function formatShortDate(dateIso: string, lang: Language): string {
  const parsed = new Date(dateIso);
  if (Number.isNaN(parsed.getTime())) return dateIso;
  return new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}
