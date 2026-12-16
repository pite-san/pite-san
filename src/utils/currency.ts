import { CurrencyCode, CurrencyMeta } from '../types/finance';

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  IDR: {
    code: 'IDR',
    symbol: 'Rp',
    decimals: 0,
    rateFromUSD: 16000,
    flag: '🇮🇩',
  },
  MMK: {
    code: 'MMK',
    symbol: 'Ks',
    decimals: 0,
    rateFromUSD: 2100,
    flag: '🇲🇲',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    decimals: 2,
    rateFromUSD: 1,
    flag: '🇺🇸',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    decimals: 2,
    rateFromUSD: 0.92,
    flag: '🇪🇺',
  },
  THB: {
    code: 'THB',
    symbol: '฿',
    decimals: 2,
    rateFromUSD: 34.5,
    flag: '🇹🇭',
  },
};

export const CURRENCY_LIST: CurrencyCode[] = ['IDR', 'MMK', 'USD', 'EUR', 'THB'];

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (from === to) return amount;
  const fromRate = CURRENCIES[from].rateFromUSD;
  const toRate = CURRENCIES[to].rateFromUSD;
  const usd = amount / fromRate;
  return usd * toRate;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: {
    showPlus?: boolean;
    compact?: boolean;
  }
): string {
  const meta = CURRENCIES[currency];
  const isNegative = amount < -0.0001;
  const isPositive = amount > 0.0001;
  const abs = Math.abs(amount);

  let formattedNumber: string;

  if (options?.compact && abs >= 1_000_000) {
    formattedNumber = new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(abs);
  } else {
    formattedNumber = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(meta.decimals === 0 ? Math.round(abs) : abs);
  }

  const sign = isNegative ? '-' : options?.showPlus && isPositive ? '+' : '';
  const space = currency === 'IDR' || currency === 'MMK' ? ' ' : '';

  return `${sign}${meta.symbol}${space}${formattedNumber}`;
}
