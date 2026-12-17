import { z } from 'zod';
import { SEED_ACCOUNTS } from '../data/seedAccounts';
import { SEED_CATEGORIES } from '../data/seedCategories';
import { SEED_SPLIT_BILLS, DEFAULT_PAYMENT_DETAILS } from '../data/seedSplitBills';
import { SEED_TRANSACTIONS } from '../data/seedTransactions';
import {
  accountSchema,
  categorySchema,
  colorModeSchema,
  currencySchema,
  languageSchema,
  monthlyBudgetSchema,
  paymentDetailsSchema,
  profileInputSchema,
  profileSchema,
  splitBillSchema,
  themeInputSchema,
  transactionSchema,
} from '../schemas/finance';
import {
  Account,
  ColorMode,
  CurrencyCode,
  Language,
  MonthlyBudgetSetting,
  PaymentTransferDetails,
  SplitBill,
  ThemeId,
  Transaction,
  TransactionCategory,
  UserProfile,
} from '../types/finance';
import { normalizeColorMode, normalizeThemeId } from '../utils/preferences';

export const STORAGE_ACCOUNTS_KEY = 'suu-buu:accounts:v1';
export const STORAGE_TRANSACTIONS_KEY = 'suu-buu:transactions:v1';
export const STORAGE_CATEGORIES_KEY = 'suu-buu:categories:v1';
export const STORAGE_SPLIT_BILLS_KEY = 'suu-buu:split-bills:v1';
export const STORAGE_PAYMENT_DETAILS_KEY = 'suu-buu:payment-details:v1';
export const STORAGE_LANG_KEY = 'suu-buu:lang:v1';
export const STORAGE_CURRENCY_KEY = 'suu-buu:currency:v1';
export const STORAGE_SOUND_KEY = 'suu-buu:sound:v1';
export const STORAGE_HAPTIC_KEY = 'suu-buu:haptics:v1';
export const STORAGE_SEASONAL_KEY = 'suu-buu:seasonal-effects:v1';
export const STORAGE_THEME_KEY = 'suu-buu:theme:v1';
export const STORAGE_MODE_KEY = 'suu-buu:mode:v1';
export const STORAGE_PROFILE_KEY = 'suu-buu:profile:v1';
export const STORAGE_ONBOARDING_KEY = 'suu-buu:onboarding-seen:v1';
export const STORAGE_REMINDER_ENABLED_KEY = 'suu-buu:reminder-enabled:v1';
export const STORAGE_REMINDER_TIME_KEY = 'suu-buu:reminder-time:v1';
export const STORAGE_LAST_NOTIF_DATE_KEY = 'suu-buu:last-notif-date:v1';
export const STORAGE_PRIVACY_KEY = 'suu-buu:privacy:v1';
export const STORAGE_MONTHLY_BUDGET_KEY = 'suu-buu:monthly-budget:v1';
export const STORAGE_LAST_BACKUP_KEY = 'suu-buu:last-backup-date:v1';
export const STORAGE_GEMINI_KEY = 'suu-buu:gemini-api-key:v1';
export const STORAGE_SCHEMA_VERSION_KEY = 'suu-buu:schema-version';
export const STORAGE_SCHEMA_VERSION = 1;

export const EMPTY_PROFILE: UserProfile = { username: '', phone: '', email: '' };

export interface LocalWorkspaceState {
  accounts: Account[];
  transactions: Transaction[];
  categories: TransactionCategory[];
  splitBills: SplitBill[];
  lang: Language;
  currency: CurrencyCode;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  paymentDetails: PaymentTransferDetails;
  theme: ThemeId;
  mode: ColorMode;
  monthlyBudget: MonthlyBudgetSetting | null;
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

type StorageMigration = (storage: Storage) => void;

const STORAGE_MIGRATIONS: Record<number, StorageMigration> = {
  0: (storage) => {
    // v0 -> v1: normalize legacy theme tokens stored by early builds.
    const rawTheme = storage.getItem(STORAGE_THEME_KEY);
    const normalizedTheme = normalizeThemeId(rawTheme);
    if (normalizedTheme) {
      storage.setItem(STORAGE_THEME_KEY, normalizedTheme);
    }
    const rawMode = storage.getItem(STORAGE_MODE_KEY);
    const normalizedMode =
      normalizeColorMode(rawMode) ??
      (rawTheme === 'obsidian' || rawTheme === 'dark' ? 'dark' : undefined);
    if (normalizedMode) {
      storage.setItem(STORAGE_MODE_KEY, normalizedMode);
    }
  },
};

/**
 * Applies ordered storage schema migrations up to STORAGE_SCHEMA_VERSION.
 * New schema versions should add a migration entry from (version - 1).
 */
export function runStorageMigrations(storage: Storage | null = getStorage()): number {
  if (!storage) return STORAGE_SCHEMA_VERSION;

  let version: number;
  try {
    const raw = storage.getItem(STORAGE_SCHEMA_VERSION_KEY);
    const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
    version = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return STORAGE_SCHEMA_VERSION;
  }

  // Never downgrade or destroy data written by a newer app version.
  if (version >= STORAGE_SCHEMA_VERSION) return version;

  while (version < STORAGE_SCHEMA_VERSION) {
    const migrate = STORAGE_MIGRATIONS[version];
    if (!migrate) break;
    try {
      migrate(storage);
    } catch {
      // A failed migration must never prevent the app from booting; retry next load.
      return version;
    }
    version += 1;
    try {
      storage.setItem(STORAGE_SCHEMA_VERSION_KEY, String(version));
    } catch {
      // ignore storage quota / privacy mode errors
    }
  }
  return version;
}

const migratedStorages = new WeakSet<Storage>();

function ensureStorageMigrated(storage: Storage | null = getStorage()): void {
  if (!storage || migratedStorages.has(storage)) return;
  migratedStorages.add(storage);
  runStorageMigrations(storage);
}

/** Ensures schema migrations have run before any preference reader executes. */
export function ensureLocalStorageMigrated(): void {
  ensureStorageMigrated();
}

function readJson(storage: Storage, key: string): unknown {
  const raw = storage.getItem(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function parseArray<T>(schema: z.ZodType<T>, value: unknown): T[] | null {
  if (!Array.isArray(value)) return null;
  // Filter invalid items rather than discarding the entire collection when a
  // single legacy/corrupted record fails validation.
  const parsed: T[] = [];
  for (const item of value) {
    const result = schema.safeParse(item);
    if (result.success) parsed.push(result.data);
  }
  return parsed;
}

export function loadInitialAccounts(storage: Storage | null = getStorage()): Account[] {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = parseArray(accountSchema, readJson(storage, STORAGE_ACCOUNTS_KEY));
    if (parsed && parsed.length > 0) return parsed;
  }
  return SEED_ACCOUNTS;
}

export function loadInitialTransactions(storage: Storage | null = getStorage()): Transaction[] {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = parseArray(transactionSchema, readJson(storage, STORAGE_TRANSACTIONS_KEY));
    if (parsed) return parsed;
  }
  return SEED_TRANSACTIONS;
}

export function loadInitialCategories(
  storage: Storage | null = getStorage()
): TransactionCategory[] {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = parseArray(categorySchema, readJson(storage, STORAGE_CATEGORIES_KEY));
    if (parsed && parsed.length > 0) return parsed;
  }
  return SEED_CATEGORIES;
}

export function loadInitialSplitBills(storage: Storage | null = getStorage()): SplitBill[] {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = parseArray(splitBillSchema, readJson(storage, STORAGE_SPLIT_BILLS_KEY));
    if (parsed) return parsed;
  }
  return SEED_SPLIT_BILLS;
}

export function loadInitialPaymentDetails(
  storage: Storage | null = getStorage()
): PaymentTransferDetails {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = readJson(storage, STORAGE_PAYMENT_DETAILS_KEY);
    if (parsed && typeof parsed === 'object') {
      const result = paymentDetailsSchema.partial().safeParse(parsed);
      if (result.success) {
        return { ...DEFAULT_PAYMENT_DETAILS, ...result.data };
      }
    }
  }
  return DEFAULT_PAYMENT_DETAILS;
}

export function loadInitialLang(storage: Storage | null = getStorage()): Language {
  ensureStorageMigrated(storage);
  if (storage) {
    const raw = storage.getItem(STORAGE_LANG_KEY);
    const result = languageSchema.safeParse(raw);
    if (result.success) return result.data;
  }
  return 'en';
}

export function loadInitialCurrency(storage: Storage | null = getStorage()): CurrencyCode {
  ensureStorageMigrated(storage);
  if (storage) {
    const raw = storage.getItem(STORAGE_CURRENCY_KEY);
    const result = currencySchema.safeParse(raw);
    if (result.success) return result.data;
  }
  return 'IDR';
}

export function loadInitialTheme(storage: Storage | null = getStorage()): ThemeId {
  ensureStorageMigrated(storage);
  if (storage) {
    const raw = storage.getItem(STORAGE_THEME_KEY);
    const result = themeInputSchema.safeParse(raw);
    if (result.success) return result.data;
  }
  return 'alabaster';
}

export function loadInitialColorMode(storage: Storage | null = getStorage()): ColorMode {
  ensureStorageMigrated(storage);
  if (storage) {
    const rawMode = storage.getItem(STORAGE_MODE_KEY);
    const parsedMode = colorModeSchema.safeParse(rawMode);
    if (parsedMode.success) return parsedMode.data;
    const normalized = normalizeColorMode(rawMode);
    if (normalized) return normalized;
    const rawTheme = storage.getItem(STORAGE_THEME_KEY);
    if (rawTheme === 'obsidian' || rawTheme === 'dark') return 'dark';
  }
  return 'light';
}

export function loadInitialProfile(storage: Storage | null = getStorage()): UserProfile {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = readJson(storage, STORAGE_PROFILE_KEY);
    if (parsed && typeof parsed === 'object') {
      const result = profileInputSchema.safeParse(parsed);
      if (result.success) {
        return {
          username: result.data.username ?? '',
          phone: result.data.phone ?? '',
          email: result.data.email ?? '',
        };
      }
    }
  }
  return EMPTY_PROFILE;
}

export function loadInitialMonthlyBudget(
  storage: Storage | null = getStorage()
): MonthlyBudgetSetting | null {
  ensureStorageMigrated(storage);
  if (storage) {
    const parsed = readJson(storage, STORAGE_MONTHLY_BUDGET_KEY);
    const result = monthlyBudgetSchema.safeParse(parsed);
    if (result.success) return result.data;
  }
  return null;
}

export function loadInitialLastBackupDate(storage: Storage | null = getStorage()): string | null {
  ensureStorageMigrated(storage);
  try {
    return storage?.getItem(STORAGE_LAST_BACKUP_KEY) ?? null;
  } catch {
    return null;
  }
}

function writeJson(storage: Storage | null, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function persistAccounts(accounts: Account[], storage: Storage | null = getStorage()): void {
  if (!storage) return;
  const result = z.array(accountSchema).safeParse(accounts);
  if (result.success) writeJson(storage, STORAGE_ACCOUNTS_KEY, result.data);
}

export function persistTransactions(
  transactions: Transaction[],
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  const result = z.array(transactionSchema).safeParse(transactions);
  if (result.success) writeJson(storage, STORAGE_TRANSACTIONS_KEY, result.data);
}

export function persistCategories(
  categories: TransactionCategory[],
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  const result = z.array(categorySchema).safeParse(categories);
  if (result.success) writeJson(storage, STORAGE_CATEGORIES_KEY, result.data);
}

export function persistSplitBills(
  splitBills: SplitBill[],
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  const result = z.array(splitBillSchema).safeParse(splitBills);
  if (result.success) writeJson(storage, STORAGE_SPLIT_BILLS_KEY, result.data);
}

export function persistPaymentDetails(
  details: PaymentTransferDetails,
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  const result = paymentDetailsSchema.safeParse(details);
  if (result.success) writeJson(storage, STORAGE_PAYMENT_DETAILS_KEY, result.data);
}

export function persistProfile(profile: UserProfile, storage: Storage | null = getStorage()): void {
  if (!storage) return;
  const result = profileSchema.safeParse(profile);
  if (result.success) writeJson(storage, STORAGE_PROFILE_KEY, result.data);
}

export function persistMonthlyBudget(
  monthlyBudget: MonthlyBudgetSetting | null,
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  if (!monthlyBudget) {
    try {
      storage.removeItem(STORAGE_MONTHLY_BUDGET_KEY);
    } catch {
      // ignore
    }
    return;
  }
  const result = monthlyBudgetSchema.safeParse(monthlyBudget);
  if (result.success) writeJson(storage, STORAGE_MONTHLY_BUDGET_KEY, result.data);
}

export function persistLang(lang: Language, storage: Storage | null = getStorage()): void {
  if (!storage || !languageSchema.safeParse(lang).success) return;
  try {
    storage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export function persistCurrency(
  currency: CurrencyCode,
  storage: Storage | null = getStorage()
): void {
  if (!storage || !currencySchema.safeParse(currency).success) return;
  try {
    storage.setItem(STORAGE_CURRENCY_KEY, currency);
  } catch {
    // ignore
  }
}

export function persistTheme(theme: ThemeId, storage: Storage | null = getStorage()): void {
  const parsed = themeInputSchema.safeParse(theme);
  if (!storage || !parsed.success) return;
  try {
    storage.setItem(STORAGE_THEME_KEY, parsed.data);
  } catch {
    // ignore
  }
}

export function persistColorMode(mode: ColorMode, storage: Storage | null = getStorage()): void {
  if (!storage || !colorModeSchema.safeParse(mode).success) return;
  try {
    storage.setItem(STORAGE_MODE_KEY, mode);
  } catch {
    // ignore
  }
}

export function persistWorkspaceToLocalStorage(
  state: LocalWorkspaceState,
  profile: UserProfile,
  storage: Storage | null = getStorage()
): void {
  if (!storage) return;
  try {
    ensureStorageMigrated(storage);
    persistAccounts(state.accounts, storage);
    persistTransactions(state.transactions, storage);
    persistCategories(state.categories, storage);
    persistSplitBills(state.splitBills, storage);
    persistPaymentDetails(state.paymentDetails, storage);
    persistLang(state.lang, storage);
    persistCurrency(state.currency, storage);
    storage.setItem(STORAGE_SOUND_KEY, String(state.soundEnabled));
    storage.setItem(STORAGE_HAPTIC_KEY, String(state.hapticEnabled));
    persistTheme(state.theme, storage);
    persistColorMode(state.mode, storage);
    storage.setItem(STORAGE_REMINDER_ENABLED_KEY, String(state.dailyReminderEnabled));
    storage.setItem(STORAGE_REMINDER_TIME_KEY, state.dailyReminderTime);
    persistMonthlyBudget(state.monthlyBudget, storage);
    persistProfile(profile, storage);
    storage.setItem(STORAGE_SCHEMA_VERSION_KEY, String(STORAGE_SCHEMA_VERSION));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function clearLocalWorkspaceStorage(storage: Storage | null = getStorage()): void {
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key && key.startsWith('suu-buu:')) keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
  } catch {
    // ignore
  }
}

// Run once on module load so legacy values are migrated before any loader runs.
if (typeof window !== 'undefined') {
  ensureStorageMigrated();
}
