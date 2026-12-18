export type Language = 'en' | 'my';

export type CurrencyCode = 'IDR' | 'MMK' | 'USD' | 'EUR' | 'THB';

export type ThemeId = 'alabaster' | 'obsidian' | 'gold' | 'mint';
export type ColorMode = 'light' | 'dark';

export interface UserProfile {
  username: string;
  phone: string;
  email: string;
}

export type AccountKind = 'standard' | 'partner';

export type AccountCategory = 'cash' | 'bank' | 'ewallet' | 'savings' | 'partner';

export type AccountIconName =
  | 'wallet'
  | 'banknote'
  | 'landmark'
  | 'smartphone'
  | 'credit-card'
  | 'piggy-bank'
  | 'coins'
  | 'user'
  | 'users'
  | 'heart-handshake'
  | 'sparkles'
  | 'globe';

export type CategoryIconName =
  | 'utensils'
  | 'car'
  | 'home'
  | 'graduation-cap'
  | 'shopping-bag'
  | 'gift'
  | 'coffee'
  | 'heart-pulse'
  | 'zap'
  | 'plane'
  | 'briefcase'
  | 'gamepad-2'
  | 'repeat'
  | 'sparkles'
  | 'shopping-cart'
  | 'fuel'
  | 'wifi'
  | 'smartphone'
  | 'stethoscope'
  | 'pill'
  | 'dumbbell'
  | 'book-open'
  | 'shirt'
  | 'paw-print'
  | 'film'
  | 'music'
  | 'piggy-bank'
  | 'trending-up'
  | 'hand-heart'
  | 'laptop'
  | 'banknote'
  | 'award';

export type AccentTone =
  | 'slate'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'violet'
  | 'rose'
  | 'teal'
  | 'indigo';

export type PartnerEntryType =
  | 'lent'
  | 'borrowed'
  | 'shared_you_paid'
  | 'shared_they_paid'
  | 'repayment_received'
  | 'repayment_sent'
  | 'adjustment';

export interface PartnerLedgerEntry {
  id: string;
  type: PartnerEntryType;
  /** Signed impact on partner balance in entry currency:
   *  + means partner owes you more (or you owe less)
   *  - means you owe partner more (or partner owes less)
   */
  netDelta: number;
  /** Original full bill amount when entry is a shared split */
  totalAmount?: number;
  currency: CurrencyCode;
  note: string;
  date: string;
  linkedAccountId?: string;
  linkedTransactionId?: string;
}

export interface Account {
  id: string;
  name: string;
  /** Optional key for default localized names ('cash' | 'bank') before user edits */
  defaultNameKey?: 'cash' | 'bank';
  kind: AccountKind;
  category: AccountCategory;
  icon: AccountIconName;
  accent: AccentTone;
  /** Native balance for standard accounts (partner accounts derive balance from entries + baseline) */
  balance: number;
  currency: CurrencyCode;
  note?: string;
  /** Partner-specific tracking fields */
  partnerRelation?: string;
  phone?: string;
  /** Optional fun avatar key (emoji or preset) for contact accounts. */
  avatar?: string;
  partnerEntries?: PartnerLedgerEntry[];
  updatedAt: string;
}

export type TransactionType = 'expense' | 'income' | 'transfer';

export type CategoryKind = 'expense' | 'income' | 'both';

export type DefaultCategoryKey =
  | 'food'
  | 'transport'
  | 'rent'
  | 'salary'
  | 'shopping'
  | 'gifts'
  | 'coffee'
  | 'freelance';

export interface TransactionCategory {
  id: string;
  name: string;
  /** Optional bilingual labels so custom categories never fall back to a mismatched key. */
  labelEn?: string;
  labelMy?: string;
  defaultKey?: DefaultCategoryKey;
  kind: CategoryKind;
  icon: CategoryIconName;
  accent: AccentTone;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: CurrencyCode;
  accountId: string;
  toAccountId?: string;
  categoryId: string;
  note: string;
  /** YYYY-MM-DD */
  date: string;
  createdAt: string;
  /** True when this is a money-given / received-gift entry (never a debt). */
  isGift?: boolean;
  /** Optional giver name for gift entries (e.g. Mom, Grace, Friend). */
  personName?: string;
  /** Optional fun avatar key for the gift giver. */
  personAvatar?: string;
}

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  decimals: number;
  /** Approximate units per 1 USD for seamless cross-currency display */
  rateFromUSD: number;
  flag: string;
}

/** Native balances grouped by currency (never mixed or converted together). */
export interface CurrencyTotals {
  currency: CurrencyCode;
  liquidTotal: number;
  owedToYou: number;
  youOwe: number;
  netWorth: number;
}

export interface MonthlyBudgetSetting {
  amount: number;
  currency: CurrencyCode;
  /** Optional per-category monthly limits keyed by category ID (same currency). */
  categoryLimits?: Record<string, number>;
  /** Last applied salary template preset, for UI highlight only. */
  templateId?: BudgetTemplateId;
}

export type BudgetTemplateId = 'balanced' | 'student' | 'saver';

// Phase 3: Split Bill & WhatsApp Voucher
export interface PaymentTransferDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
  ewalletNote: string;
}

export type SplitMode = 'equal' | 'itemized';

export interface SplitBillItem {
  id: string;
  name: string;
  price: number;
  /** Participant IDs assigned to this item when splitMode === 'itemized' */
  assignedParticipantIds: string[];
}

export interface SplitParticipant {
  id: string;
  name: string;
  phone?: string;
  isMe?: boolean;
  /** Optional fun avatar key for this participant. */
  avatar?: string;
  /** Linked Partner account ID if pulled from saved Partners */
  partnerAccountId?: string;
  /** Share amount in bill currency */
  shareAmount: number;
  paid: boolean;
  paidAt?: string;
  receivedAccountId?: string;
  repaymentTransactionId?: string;
}

export interface SplitBill {
  id: string;
  title: string;
  date: string;
  currency: CurrencyCode;
  paidByAccountId: string;
  splitMode: SplitMode;
  items: SplitBillItem[];
  participants: SplitParticipant[];
  totalAmount: number;
  /** Linked expense transaction ID if user recorded bill on paying account */
  expenseTransactionId?: string;
  /** Whether partner shares were synced to Partner account ledgers on creation */
  syncedPartnerShares?: boolean;
  createdAt: string;
}
