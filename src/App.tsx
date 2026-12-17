import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  EmailAuthProvider,
  User,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signOut,
} from 'firebase/auth';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Landmark,
  LayoutList,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Share2,
  SlidersHorizontal,
  Tags,
  Wallet,
} from 'lucide-react';
import {
  Account,
  AccountKind,
  ColorMode,
  CurrencyCode,
  CurrencyTotals,
  Language,
  MonthlyBudgetSetting,
  PartnerLedgerEntry,
  PaymentTransferDetails,
  SplitBill,
  ThemeId,
  Transaction,
  TransactionCategory,
  UserProfile,
} from './types/finance';
import { SEED_ACCOUNTS } from './data/seedAccounts';
import { SEED_CATEGORIES } from './data/seedCategories';
import { SEED_TRANSACTIONS } from './data/seedTransactions';
import { DEFAULT_PAYMENT_DETAILS, SEED_SPLIT_BILLS } from './data/seedSplitBills';
import { TRANSLATIONS } from './i18n/translations';
import { convertCurrency } from './utils/currency';
import { getAccountBalanceInCurrency, getAccountDisplayName } from './utils/accountHelpers';
import {
  applyTransactionEditToAccounts,
  syncAccountsForTransaction,
} from './utils/transactionSync';
import {
  playClick,
  playCoinChime,
  playExpensePluck,
  playPop,
  playSaveChime,
  playSwoosh,
  playThemeSwitch,
  setSoundEnabled as setAudioEngineEnabled,
} from './utils/soundEffects';
import { auth, googleProvider, isFirebaseConfigured } from './services/firebase';
import {
  deleteUserCloudData,
  fetchWorkspaceFromCloud,
  normalizeColorMode,
  normalizeThemeId,
  pushUserProfileToCloud,
  pushWorkspaceToCloud,
  subscribeWorkspaceCloud,
  WorkspacePayload,
  WorkspaceSnapshotData,
} from './services/cloudSync';
import { setHapticsEnabled, triggerHaptic } from './utils/haptics';
import { HeaderBar } from './components/HeaderBar';
import { SummaryHero } from './components/SummaryHero';
import { AccountCard } from './components/AccountCard';
import { AccountFormModal } from './components/modals/AccountFormModal';
import { AdjustBalanceModal } from './components/modals/AdjustBalanceModal';
import { PartnerLedgerModal } from './components/modals/PartnerLedgerModal';
import { TransactionFormModal } from './components/modals/TransactionFormModal';
import { CategoryManagerModal } from './components/modals/CategoryManagerModal';
import { PaymentSettingsModal } from './components/modals/PaymentSettingsModal';
import { SplitBillFormModal } from './components/modals/SplitBillFormModal';
import { WhatsAppVoucherModal } from './components/modals/WhatsAppVoucherModal';
import { CloudSyncModal } from './components/modals/CloudSyncModal';
import { DateRangeStatementModal } from './components/modals/DateRangeStatementModal';
import { NotificationCenterModal } from './components/modals/NotificationCenterModal';
import { SettingsModal, DeleteAccountResult } from './components/modals/SettingsModal';
import { OnboardingTutorial } from './components/OnboardingTutorial';
import { DayByDayFeed } from './components/transactions/DayByDayFeed';
import {
  MonthlyCalendarView,
  formatMonthHeading,
} from './components/transactions/MonthlyCalendarView';
import { CategoryBreakdownCard } from './components/transactions/CategoryBreakdownCard';
import { MonthlyInsightsCard } from './components/transactions/MonthlyInsightsCard';
import { SplitBillsView } from './components/split/SplitBillsView';
import { AnimatedNumber } from './components/ui/AnimatedNumber';
import { InstallAppBanner } from './components/InstallAppBanner';
import { CelebrationBurst } from './components/CelebrationBurst';
import { FestivalAmbient } from './components/FestivalAmbient';
import { PushToTalkFab } from './components/PushToTalkFab';
import { VoiceCaptureSheet } from './components/VoiceCaptureSheet';
import { parseSmartLog, SmartLogParseResult } from './utils/smartLogParser';
import { BeforeInstallPromptEvent } from './utils/pwa';

type MainTab = 'accounts' | 'transactions' | 'calendar' | 'split';
type ThemeMode = ThemeId;
type FilterTab = 'all' | 'standard' | 'partner';

const STORAGE_ACCOUNTS_KEY = 'suu-buu:accounts:v1';
const STORAGE_TRANSACTIONS_KEY = 'suu-buu:transactions:v1';
const STORAGE_CATEGORIES_KEY = 'suu-buu:categories:v1';
const STORAGE_SPLIT_BILLS_KEY = 'suu-buu:split-bills:v1';
const STORAGE_PAYMENT_DETAILS_KEY = 'suu-buu:payment-details:v1';
const STORAGE_LANG_KEY = 'suu-buu:lang:v1';
const STORAGE_CURRENCY_KEY = 'suu-buu:currency:v1';
const STORAGE_SOUND_KEY = 'suu-buu:sound:v1';
const STORAGE_HAPTIC_KEY = 'suu-buu:haptics:v1';
const STORAGE_SEASONAL_KEY = 'suu-buu:seasonal-effects:v1';
const STORAGE_THEME_KEY = 'suu-buu:theme:v1';
const STORAGE_MODE_KEY = 'suu-buu:mode:v1';
const STORAGE_PROFILE_KEY = 'suu-buu:profile:v1';
const STORAGE_ONBOARDING_KEY = 'suu-buu:onboarding-seen:v1';
const STORAGE_REMINDER_ENABLED_KEY = 'suu-buu:reminder-enabled:v1';
const STORAGE_REMINDER_TIME_KEY = 'suu-buu:reminder-time:v1';
const STORAGE_LAST_NOTIF_DATE_KEY = 'suu-buu:last-notif-date:v1';
const STORAGE_PRIVACY_KEY = 'suu-buu:privacy:v1';
const STORAGE_MONTHLY_BUDGET_KEY = 'suu-buu:monthly-budget:v1';
const STORAGE_LAST_BACKUP_KEY = 'suu-buu:last-backup-date:v1';
const STORAGE_GEMINI_KEY = 'suu-buu:gemini-api-key:v1';

function loadInitialAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_ACCOUNTS;
}

function loadInitialTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_TRANSACTIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_TRANSACTIONS;
}

function loadInitialCategories(): TransactionCategory[] {
  try {
    const raw = localStorage.getItem(STORAGE_CATEGORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_CATEGORIES;
}

function loadInitialSplitBills(): SplitBill[] {
  try {
    const raw = localStorage.getItem(STORAGE_SPLIT_BILLS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return SEED_SPLIT_BILLS;
}

function loadInitialPaymentDetails(): PaymentTransferDetails {
  try {
    const raw = localStorage.getItem(STORAGE_PAYMENT_DETAILS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_PAYMENT_DETAILS, ...parsed };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_PAYMENT_DETAILS;
}

function loadInitialLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_LANG_KEY);
    if (raw === 'en' || raw === 'my') return raw;
  } catch {
    // ignore
  }
  return 'en';
}

function loadInitialCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENCY_KEY);
    if (raw === 'IDR' || raw === 'MMK' || raw === 'USD' || raw === 'EUR' || raw === 'THB') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'IDR';
}

function loadInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    const normalized = normalizeThemeId(raw);
    if (normalized) return normalized;
  } catch {
    // ignore
  }
  return 'alabaster';
}

function loadInitialColorMode(): ColorMode {
  try {
    const rawMode = localStorage.getItem(STORAGE_MODE_KEY);
    const normalized = normalizeColorMode(rawMode);
    if (normalized) return normalized;
    const rawTheme = localStorage.getItem(STORAGE_THEME_KEY);
    if (rawTheme === 'obsidian' || rawTheme === 'dark') return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

const EMPTY_PROFILE: UserProfile = { username: '', phone: '', email: '' };

function loadInitialProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          username: typeof parsed.username === 'string' ? parsed.username : '',
          phone: typeof parsed.phone === 'string' ? parsed.phone : '',
          email: typeof parsed.email === 'string' ? parsed.email : '',
        };
      }
    }
  } catch {
    // ignore
  }
  return EMPTY_PROFILE;
}

function loadInitialMonthlyBudget(): MonthlyBudgetSetting | null {
  try {
    const raw = localStorage.getItem(STORAGE_MONTHLY_BUDGET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.amount === 'number' &&
      Number.isFinite(parsed.amount) &&
      parsed.amount > 0 &&
      typeof parsed.currency === 'string' &&
      ['IDR', 'MMK', 'USD', 'EUR', 'THB'].includes(parsed.currency)
    ) {
      return { amount: parsed.amount, currency: parsed.currency as CurrencyCode };
    }
  } catch {
    // ignore
  }
  return null;
}

function loadInitialLastBackupDate(): string | null {
  try {
    return localStorage.getItem(STORAGE_LAST_BACKUP_KEY);
  } catch {
    return null;
  }
}

const THEME_META_COLORS: Record<ThemeMode, Record<ColorMode, string>> = {
  alabaster: { light: '#eef2f4', dark: '#141b1a' },
  obsidian: { light: '#eef1f6', dark: '#141821' },
  gold: { light: '#faf6ee', dark: '#1c1710' },
  mint: { light: '#eef7f4', dark: '#0f1d1b' },
};

interface LocalWorkspaceState {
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
  theme: ThemeMode;
  mode: ColorMode;
  monthlyBudget: MonthlyBudgetSetting | null;
}

function workspaceFingerprints(state: LocalWorkspaceState) {
  return {
    accounts: JSON.stringify(state.accounts),
    transactions: JSON.stringify(state.transactions),
    categories: JSON.stringify(state.categories),
    splitBills: JSON.stringify(state.splitBills),
    preferences: JSON.stringify({
      lang: state.lang,
      currency: state.currency,
      soundEnabled: state.soundEnabled,
      hapticEnabled: state.hapticEnabled,
      dailyReminderEnabled: state.dailyReminderEnabled,
      dailyReminderTime: state.dailyReminderTime,
      paymentDetails: state.paymentDetails,
      theme: state.theme,
      mode: state.mode,
      monthlyBudget: state.monthlyBudget,
    }),
  };
}

function clearLocalWorkspaceStorage() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith('suu-buu:')) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    // ignore
  }
}

function persistWorkspaceToLocalStorage(
  state: LocalWorkspaceState,
  profile: UserProfile
) {
  try {
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(state.accounts));
    localStorage.setItem(
      STORAGE_TRANSACTIONS_KEY,
      JSON.stringify(state.transactions)
    );
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(state.categories));
    localStorage.setItem(STORAGE_SPLIT_BILLS_KEY, JSON.stringify(state.splitBills));
    localStorage.setItem(
      STORAGE_PAYMENT_DETAILS_KEY,
      JSON.stringify(state.paymentDetails)
    );
    localStorage.setItem(STORAGE_LANG_KEY, state.lang);
    localStorage.setItem(STORAGE_CURRENCY_KEY, state.currency);
    localStorage.setItem(STORAGE_SOUND_KEY, String(state.soundEnabled));
    localStorage.setItem(STORAGE_HAPTIC_KEY, String(state.hapticEnabled));
    localStorage.setItem(STORAGE_THEME_KEY, state.theme);
    localStorage.setItem(STORAGE_MODE_KEY, state.mode);
    localStorage.setItem(
      STORAGE_REMINDER_ENABLED_KEY,
      String(state.dailyReminderEnabled)
    );
    localStorage.setItem(STORAGE_REMINDER_TIME_KEY, state.dailyReminderTime);
    if (state.monthlyBudget) {
      localStorage.setItem(
        STORAGE_MONTHLY_BUDGET_KEY,
        JSON.stringify(state.monthlyBudget)
      );
    } else {
      localStorage.removeItem(STORAGE_MONTHLY_BUDGET_KEY);
    }
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function App() {
  const [accounts, setAccounts] = useState<Account[]>(loadInitialAccounts);
  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [categories, setCategories] = useState<TransactionCategory[]>(loadInitialCategories);
  const [splitBills, setSplitBills] = useState<SplitBill[]>(loadInitialSplitBills);
  const [paymentDetails, setPaymentDetails] = useState<PaymentTransferDetails>(
    loadInitialPaymentDetails
  );
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [currency, setCurrency] = useState<CurrencyCode>(loadInitialCurrency);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [colorMode, setColorMode] = useState<ColorMode>(loadInitialColorMode);
  const [profile, setProfile] = useState<UserProfile>(loadInitialProfile);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SOUND_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [hapticEnabled, setHapticEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HAPTIC_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [seasonalEffectsEnabled, setSeasonalEffectsEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SEASONAL_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_REMINDER_ENABLED_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [dailyReminderTime, setDailyReminderTime] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_REMINDER_TIME_KEY) || '20:30';
    } catch {
      return '20:30';
    }
  });
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_GEMINI_KEY) || '';
    } catch {
      return '';
    }
  });
  const [privacyMode, setPrivacyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_PRIVACY_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [monthlyBudget, setMonthlyBudget] = useState<MonthlyBudgetSetting | null>(
    loadInitialMonthlyBudget
  );
  const [lastBackupDate, setLastBackupDate] = useState<string | null>(
    loadInitialLastBackupDate
  );

  // Firebase Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'offline'>('local');
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_ONBOARDING_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const reloadOnControllerChangeRef = useRef(false);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2200);
  };
  const cloudReadyRef = useRef(false);
  const activeUidRef = useRef<string | null>(null);
  const lastSyncedFingerprintRef = useRef({
    accounts: '',
    transactions: '',
    categories: '',
    splitBills: '',
    preferences: '',
  });
  const pendingCloudPushRef = useRef<WorkspacePayload>({});
  const cloudPushTimerRef = useRef<number | null>(null);

  /** Cancels the pending debounced Firestore write and drops its queued payload. */
  const cancelPendingCloudPush = () => {
    if (cloudPushTimerRef.current !== null) {
      window.clearTimeout(cloudPushTimerRef.current);
      cloudPushTimerRef.current = null;
    }
    pendingCloudPushRef.current = {};
  };

  const [mainTab, setMainTab] = useState<MainTab>('accounts');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Month & Date state for Transactions & Calendar
  const [activeMonth, setActiveMonth] = useState<string>(() =>
    new Date().toISOString().slice(0, 7)
  );
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);

  // PWA install prompt
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Statement modal + celebratory animation state
  const [statementModalOpen, setStatementModalOpen] = useState(false);
  const [celebration, setCelebration] = useState<{
    trigger: number;
    tone: 'emerald' | 'amber';
  }>({ trigger: 0, tone: 'emerald' });
  const triggerCelebration = (tone: 'emerald' | 'amber' = 'emerald') => {
    setCelebration((prev) => ({ trigger: prev.trigger + 1, tone }));
  };

  // Account Modals
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialKind, setFormInitialKind] = useState<AccountKind>('standard');
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [adjustingAccount, setAdjustingAccount] = useState<Account | null>(null);
  const [ledgerPartnerId, setLedgerPartnerId] = useState<string | null>(null);

  // Transaction & Category Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [txDefaultDate, setTxDefaultDate] = useState<string | null>(null);
  const [txPrefill, setTxPrefill] = useState<{
    text: string;
    parse: SmartLogParseResult;
  } | null>(null);
  const [voiceSheetOpen, setVoiceSheetOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

  // Split Bill & Voucher Modals
  const [splitModalOpen, setSplitModalOpen] = useState(false);
  const [editingSplitBill, setEditingSplitBill] = useState<SplitBill | null>(null);
  const [voucherBillId, setVoucherBillId] = useState<string | null>(null);
  const [voucherParticipantId, setVoucherParticipantId] = useState<string | null>(null);
  const [paymentSettingsOpen, setPaymentSettingsOpen] = useState(false);

  /**
   * Replaces all local workspace state + localStorage with the clean default
   * workspace. Used for brand-new cloud accounts and resets — never pushes.
   */
  const applyCleanWorkspaceState = (options?: { clearStorage?: boolean }) => {
    const cleanAccounts = SEED_ACCOUNTS;
    const cleanCategories = SEED_CATEGORIES;
    const cleanTransactions: Transaction[] = [];
    const cleanSplitBills: SplitBill[] = [];
    const cleanPaymentDetails = DEFAULT_PAYMENT_DETAILS;
    const cleanProfile = EMPTY_PROFILE;

    cancelPendingCloudPush();
    if (options?.clearStorage) {
      clearLocalWorkspaceStorage();
      setGeminiApiKey('');
    }

    const cleanState: LocalWorkspaceState = {
      accounts: cleanAccounts,
      transactions: cleanTransactions,
      categories: cleanCategories,
      splitBills: cleanSplitBills,
      lang: 'en',
      currency: 'IDR',
      soundEnabled: true,
      hapticEnabled: true,
      dailyReminderEnabled: true,
      dailyReminderTime: '20:30',
      paymentDetails: cleanPaymentDetails,
      theme: 'alabaster',
      mode: 'light',
      monthlyBudget: null,
    };
    lastSyncedFingerprintRef.current = workspaceFingerprints(cleanState);
    persistWorkspaceToLocalStorage(cleanState, cleanProfile);

    setAccounts(cleanAccounts);
    setTransactions(cleanTransactions);
    setCategories(cleanCategories);
    setSplitBills(cleanSplitBills);
    setPaymentDetails(cleanPaymentDetails);
    setLang('en');
    setCurrency('IDR');
    setSoundEnabled(true);
    setHapticEnabled(true);
    setSeasonalEffectsEnabled(true);
    setDailyReminderEnabled(true);
    setDailyReminderTime('20:30');
    setTheme('alabaster');
    setColorMode('light');
    setMonthlyBudget(null);
    setProfile(cleanProfile);
    setFilterTab('all');
    setSearchQuery('');
    setSelectedCalendarDate(null);
    setActiveMonth(new Date().toISOString().slice(0, 7));
    setAudioEngineEnabled(true);
    setHapticsEnabled(true);

    return {
      accounts: cleanAccounts,
      transactions: cleanTransactions,
      categories: cleanCategories,
      splitBills: cleanSplitBills,
      preferences: {
        lang: 'en' as Language,
        currency: 'IDR' as CurrencyCode,
        soundEnabled: true,
        hapticEnabled: true,
        dailyReminderEnabled: true,
        dailyReminderTime: '20:30',
        paymentDetails: cleanPaymentDetails,
        theme: 'alabaster' as ThemeId,
        mode: 'light' as ColorMode,
        monthlyBudget: null,
      },
    };
  };


  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = colorMode === 'dark';
    root.dataset.theme = theme;
    root.dataset.mode = colorMode;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = colorMode;
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
      localStorage.setItem(STORAGE_MODE_KEY, colorMode);
    } catch {
      // ignore
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute(
        'content',
        THEME_META_COLORS[theme]?.[colorMode] ?? '#e9eff6'
      );
    }
  }, [theme, colorMode]);

  useEffect(() => {
    setHapticsEnabled(hapticEnabled);
    try {
      localStorage.setItem(STORAGE_HAPTIC_KEY, String(hapticEnabled));
    } catch {
      // ignore
    }
  }, [hapticEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SEASONAL_KEY, String(seasonalEffectsEnabled));
    } catch {
      // ignore
    }
  }, [seasonalEffectsEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  // Subtle haptic / micro-bounce feedback on every button/switch tap.
  useEffect(() => {
    if (!hapticEnabled) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const control = target?.closest('button, [role="switch"]') as HTMLElement | null;
      if (control) triggerHaptic(true, control);
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => document.removeEventListener('pointerdown', handlePointerDown, true);
  }, [hapticEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRANSACTIONS_KEY, JSON.stringify(transactions));
    } catch {
      // ignore
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(categories));
    } catch {
      // ignore
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SPLIT_BILLS_KEY, JSON.stringify(splitBills));
    } catch {
      // ignore
    }
  }, [splitBills]);

  useEffect(() => {
    setAudioEngineEnabled(soundEnabled);
    try {
      localStorage.setItem(STORAGE_SOUND_KEY, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REMINDER_ENABLED_KEY, String(dailyReminderEnabled));
      localStorage.setItem(STORAGE_REMINDER_TIME_KEY, dailyReminderTime);
    } catch {
      // ignore
    }
  }, [dailyReminderEnabled, dailyReminderTime]);

  // Gemini API key stays device-local only — never part of workspace/cloud sync
  useEffect(() => {
    try {
      const trimmed = geminiApiKey.trim();
      if (trimmed) {
        localStorage.setItem(STORAGE_GEMINI_KEY, trimmed);
      } else {
        localStorage.removeItem(STORAGE_GEMINI_KEY);
      }
    } catch {
      // ignore
    }
  }, [geminiApiKey]);

  // PWA service worker registration + update-ready detection
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let registration: ServiceWorkerRegistration | null = null;
    let cancelled = false;

    const promoteWaitingWorker = (worker: ServiceWorker | null) => {
      if (!worker || !navigator.serviceWorker.controller) return;
      waitingWorkerRef.current = worker;
      setUpdateReady(true);
    };

    const onControllerChange = () => {
      if (reloadOnControllerChangeRef.current) {
        reloadOnControllerChangeRef.current = false;
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (cancelled) return;
        registration = reg;
        promoteWaitingWorker(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed') {
              promoteWaitingWorker(installing);
            }
          });
        });
      })
      .catch(() => {
        // Service workers are optional; ignore registration failures.
      });

    const checkForUpdate = () => {
      if (document.visibilityState !== 'visible') return;
      registration?.update().catch(() => {
        // ignore update check failures
      });
    };
    const interval = window.setInterval(checkForUpdate, 60_000);
    document.addEventListener('visibilitychange', checkForUpdate);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', checkForUpdate);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const applyAppUpdate = () => {
    const worker = waitingWorkerRef.current;
    reloadOnControllerChangeRef.current = true;
    if (!worker) {
      window.location.reload();
      return;
    }
    worker.postMessage({ type: 'SKIP_WAITING' });
    window.setTimeout(() => {
      if (reloadOnControllerChangeRef.current) {
        reloadOnControllerChangeRef.current = false;
        window.location.reload();
      }
    }, 1500);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PAYMENT_DETAILS_KEY, JSON.stringify(paymentDetails));
    } catch {
      // ignore
    }
  }, [paymentDetails]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRIVACY_KEY, String(privacyMode));
    } catch {
      // ignore
    }
  }, [privacyMode]);

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      // Any sign-in / sign-out / user change locks cloud writes immediately and
      // cancels any pending debounced push.
      cloudReadyRef.current = false;
      cancelPendingCloudPush();
      setUser(nextUser);
      if (!nextUser) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus(navigator.onLine ? 'syncing' : 'offline');

      // Show the onboarding tutorial for brand-new accounts.
      try {
        const created = nextUser.metadata.creationTime
          ? Date.parse(nextUser.metadata.creationTime)
          : NaN;
        const lastSignIn = nextUser.metadata.lastSignInTime
          ? Date.parse(nextUser.metadata.lastSignInTime)
          : NaN;
        if (
          Number.isFinite(created) &&
          Number.isFinite(lastSignIn) &&
          Math.abs(lastSignIn - created) < 60_000
        ) {
          localStorage.removeItem(STORAGE_ONBOARDING_KEY);
          setTutorialOpen(true);
        }
      } catch {
        // ignore
      }
    });
  }, []);

  // Firestore Real-time Workspace Sync
  const latestLocalStateRef = useRef({
    accounts,
    transactions,
    categories,
    splitBills,
    profile,
    lang,
    currency,
    soundEnabled,
    hapticEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
    theme,
    mode: colorMode,
    monthlyBudget,
  });
  latestLocalStateRef.current = {
    accounts,
    transactions,
    categories,
    splitBills,
    profile,
    lang,
    currency,
    soundEnabled,
    hapticEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
    theme,
    mode: colorMode,
    monthlyBudget,
  };

  /**
   * Applies a live Firestore snapshot (unlike sign-in hydration this keeps
   * slices missing from the snapshot — e.g. our own echoed doc — untouched).
   * Fingerprints are recorded first so the auto-save effects never echo the
   * cloud data back to Firestore.
   */
  const applyLiveCloudSnapshot = (data: WorkspaceSnapshotData) => {
    const snap = latestLocalStateRef.current;
    const nextAccounts = data.accounts ?? snap.accounts;
    const nextTransactions = data.transactions ?? snap.transactions;
    const nextCategories = data.categories ?? snap.categories;
    const nextSplitBills = data.splitBills ?? snap.splitBills;
    const nextProfile = data.profile ?? snap.profile;
    const nextPrefs = data.preferences
      ? {
          lang: data.preferences.lang ?? snap.lang,
          currency: data.preferences.currency ?? snap.currency,
          soundEnabled:
            typeof data.preferences.soundEnabled === 'boolean'
              ? data.preferences.soundEnabled
              : snap.soundEnabled,
          hapticEnabled:
            typeof data.preferences.hapticEnabled === 'boolean'
              ? data.preferences.hapticEnabled
              : snap.hapticEnabled,
          dailyReminderEnabled:
            typeof data.preferences.dailyReminderEnabled === 'boolean'
              ? data.preferences.dailyReminderEnabled
              : snap.dailyReminderEnabled,
          dailyReminderTime:
            data.preferences.dailyReminderTime ?? snap.dailyReminderTime,
          paymentDetails: data.preferences.paymentDetails ?? snap.paymentDetails,
          theme: normalizeThemeId(data.preferences.theme) ?? snap.theme,
          mode:
            normalizeColorMode(data.preferences.mode) ??
            data.preferences.mode ??
            snap.mode,
          monthlyBudget:
            data.preferences.monthlyBudget !== undefined
              ? data.preferences.monthlyBudget
              : snap.monthlyBudget,
        }
      : {
          lang: snap.lang,
          currency: snap.currency,
          soundEnabled: snap.soundEnabled,
          hapticEnabled: snap.hapticEnabled,
          dailyReminderEnabled: snap.dailyReminderEnabled,
          dailyReminderTime: snap.dailyReminderTime,
          paymentDetails: snap.paymentDetails,
          theme: snap.theme,
          mode: snap.mode,
          monthlyBudget: snap.monthlyBudget,
        };

    const nextState: LocalWorkspaceState = {
      accounts: nextAccounts,
      transactions: nextTransactions,
      categories: nextCategories,
      splitBills: nextSplitBills,
      ...nextPrefs,
    };

    // Record hydrated values so the push effects below never echo cloud data
    // straight back to Firestore.
    lastSyncedFingerprintRef.current = workspaceFingerprints(nextState);
    persistWorkspaceToLocalStorage(nextState, nextProfile);

    setAccounts(nextAccounts);
    setTransactions(nextTransactions);
    setCategories(nextCategories);
    setSplitBills(nextSplitBills);
    setProfile(nextProfile);
    setLang(nextPrefs.lang);
    setCurrency(nextPrefs.currency);
    setSoundEnabled(nextPrefs.soundEnabled);
    setHapticEnabled(nextPrefs.hapticEnabled);
    setDailyReminderEnabled(nextPrefs.dailyReminderEnabled);
    setDailyReminderTime(nextPrefs.dailyReminderTime);
    setPaymentDetails(nextPrefs.paymentDetails);
    setTheme(nextPrefs.theme);
    setColorMode(nextPrefs.mode);
    setMonthlyBudget(nextPrefs.monthlyBudget);
  };

  /**
   * Strict cloud-wins hydration on sign-in. Every slice comes from Firestore,
   * falling back to clean defaults for missing slices — never old local data.
   */
  const hydrateFromCloud = (data: WorkspaceSnapshotData) => {
    const prefs = data.preferences;
    const nextAccounts = data.accounts ?? SEED_ACCOUNTS;
    const nextTransactions = data.transactions ?? [];
    const nextCategories = data.categories ?? SEED_CATEGORIES;
    const nextSplitBills = data.splitBills ?? [];
    const nextProfile = data.profile ?? EMPTY_PROFILE;
    const nextPrefs = {
      lang: prefs?.lang ?? ('en' as Language),
      currency: prefs?.currency ?? ('IDR' as CurrencyCode),
      soundEnabled:
        typeof prefs?.soundEnabled === 'boolean' ? prefs.soundEnabled : true,
      hapticEnabled:
        typeof prefs?.hapticEnabled === 'boolean' ? prefs.hapticEnabled : true,
      dailyReminderEnabled:
        typeof prefs?.dailyReminderEnabled === 'boolean'
          ? prefs.dailyReminderEnabled
          : true,
      dailyReminderTime: prefs?.dailyReminderTime ?? '20:30',
      paymentDetails: prefs?.paymentDetails ?? DEFAULT_PAYMENT_DETAILS,
      theme: normalizeThemeId(prefs?.theme) ?? ('alabaster' as ThemeId),
      mode: normalizeColorMode(prefs?.mode) ?? ('light' as ColorMode),
      monthlyBudget: prefs?.monthlyBudget ?? null,
    };

    const nextState: LocalWorkspaceState = {
      accounts: nextAccounts,
      transactions: nextTransactions,
      categories: nextCategories,
      splitBills: nextSplitBills,
      ...nextPrefs,
    };

    lastSyncedFingerprintRef.current = workspaceFingerprints(nextState);
    persistWorkspaceToLocalStorage(nextState, nextProfile);

    setAccounts(nextAccounts);
    setTransactions(nextTransactions);
    setCategories(nextCategories);
    setSplitBills(nextSplitBills);
    setProfile(nextProfile);
    setLang(nextPrefs.lang);
    setCurrency(nextPrefs.currency);
    setSoundEnabled(nextPrefs.soundEnabled);
    setHapticEnabled(nextPrefs.hapticEnabled);
    setDailyReminderEnabled(nextPrefs.dailyReminderEnabled);
    setDailyReminderTime(nextPrefs.dailyReminderTime);
    setPaymentDetails(nextPrefs.paymentDetails);
    setTheme(nextPrefs.theme);
    setColorMode(nextPrefs.mode);
    setMonthlyBudget(nextPrefs.monthlyBudget);
  };

  const scheduleCloudPush = (payload: WorkspacePayload) => {
    // Hard gate: no Firestore writes before cloud hydration has completed.
    if (!activeUidRef.current || !cloudReadyRef.current) return;
    pendingCloudPushRef.current = { ...pendingCloudPushRef.current, ...payload };
    setSyncStatus(navigator.onLine ? 'syncing' : 'offline');

    if (cloudPushTimerRef.current !== null) {
      window.clearTimeout(cloudPushTimerRef.current);
    }

    cloudPushTimerRef.current = window.setTimeout(() => {
      cloudPushTimerRef.current = null;
      const uid = activeUidRef.current;
      const toPush = pendingCloudPushRef.current;
      pendingCloudPushRef.current = {};
      if (
        !uid ||
        !cloudReadyRef.current ||
        Object.keys(toPush).length === 0
      ) {
        return;
      }

      pushWorkspaceToCloud(uid, toPush)
        .then(() => {
          // setDoc promises resolved — mark Synced immediately without waiting
          // for the onSnapshot listener round-trip.
          if (
            activeUidRef.current === uid &&
            cloudPushTimerRef.current === null &&
            Object.keys(pendingCloudPushRef.current).length === 0
          ) {
            setSyncStatus(navigator.onLine ? 'synced' : 'offline');
          }
        })
        .catch(() => {
          if (activeUidRef.current === uid) {
            setSyncStatus('offline');
          }
        });
    }, 600);
  };

  useEffect(() => {
    if (!user) {
      activeUidRef.current = null;
      cloudReadyRef.current = false;
      cancelPendingCloudPush();
      return;
    }

    const uid = user.uid;
    activeUidRef.current = uid;
    cloudReadyRef.current = false;
    cancelPendingCloudPush();
    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    const start = async () => {
      setSyncStatus(navigator.onLine ? 'syncing' : 'offline');

      // Cloud Firestore is the ONLY source of truth: fetch from the server
      // FIRST. Local browser data is never pushed up on sign-in.
      const cloud = await fetchWorkspaceFromCloud(uid);
      if (cancelled || activeUidRef.current !== uid) return;

      if (cloud.exists) {
        hydrateFromCloud(cloud.data);
        if (cancelled || activeUidRef.current !== uid) return;
        cloudReadyRef.current = true;
        setSyncStatus(
          cloud.data.fromCache || !navigator.onLine ? 'offline' : 'synced'
        );
      } else {
        // Brand-new / completely empty account: clean default workspace only.
        applyCleanWorkspaceState();
        if (cancelled || activeUidRef.current !== uid) return;
        cloudReadyRef.current = true;
        setSyncStatus(navigator.onLine ? 'synced' : 'offline');
      }

      unsubscribe = subscribeWorkspaceCloud(
        uid,
        (data, isEmpty) => {
          if (cancelled || isEmpty) return;
          if (!cloudReadyRef.current) return;
          // Ignore cached/optimistic snapshots so stale cache never overwrites
          // authoritative server data we already hydrated from.
          if (data.fromCache) return;
          if (data.hasPendingWrites) return;

          applyLiveCloudSnapshot(data);
          setSyncStatus(navigator.onLine ? 'synced' : 'offline');
        },
        () => {
          if (!cancelled) setSyncStatus('offline');
        }
      );
    };

    void start();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
      if (activeUidRef.current === uid) {
        activeUidRef.current = null;
      }
      cloudReadyRef.current = false;
      cancelPendingCloudPush();
    };
  }, [user]);

  // Push local changes to Firestore in the background (debounced), only after
  // cloud hydration has completed and only for slices that actually changed.
  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const fp = JSON.stringify(accounts);
    if (fp === lastSyncedFingerprintRef.current.accounts) return;
    lastSyncedFingerprintRef.current.accounts = fp;
    scheduleCloudPush({ accounts });
  }, [accounts, user]);

  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const fp = JSON.stringify(transactions);
    if (fp === lastSyncedFingerprintRef.current.transactions) return;
    lastSyncedFingerprintRef.current.transactions = fp;
    scheduleCloudPush({ transactions });
  }, [transactions, user]);

  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const fp = JSON.stringify(categories);
    if (fp === lastSyncedFingerprintRef.current.categories) return;
    lastSyncedFingerprintRef.current.categories = fp;
    scheduleCloudPush({ categories });
  }, [categories, user]);

  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const fp = JSON.stringify(splitBills);
    if (fp === lastSyncedFingerprintRef.current.splitBills) return;
    lastSyncedFingerprintRef.current.splitBills = fp;
    scheduleCloudPush({ splitBills });
  }, [splitBills, user]);

  useEffect(() => {
    if (!user || !cloudReadyRef.current) return;
    const prefs = {
      lang,
      currency,
      soundEnabled,
      hapticEnabled,
      dailyReminderEnabled,
      dailyReminderTime,
      paymentDetails,
      theme,
      mode: colorMode,
      monthlyBudget,
    };
    const fp = JSON.stringify(prefs);
    if (fp === lastSyncedFingerprintRef.current.preferences) return;
    lastSyncedFingerprintRef.current.preferences = fp;
    scheduleCloudPush({ preferences: prefs });
  }, [
    lang,
    currency,
    soundEnabled,
    hapticEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
    monthlyBudget,
    theme,
    colorMode,
    user,
  ]);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => setDeferredPrompt(null);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallPWA = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return true;
  };

  const persistLocalWorkspaceNow = () => {
    persistWorkspaceToLocalStorage(
      {
        accounts,
        transactions,
        categories,
        splitBills,
        lang,
        currency,
        soundEnabled,
        hapticEnabled,
        dailyReminderEnabled,
        dailyReminderTime,
        paymentDetails,
        theme,
        mode: colorMode,
        monthlyBudget,
      },
      profile
    );
  };

  const currentPreferences = () => ({
    lang,
    currency,
    soundEnabled,
    hapticEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
    theme,
    mode: colorMode,
    monthlyBudget,
  });

  const handleManualSave = () => {
    persistLocalWorkspaceNow();

    const uid = activeUidRef.current;
    if (uid && cloudReadyRef.current) {
      if (cloudPushTimerRef.current !== null) {
        window.clearTimeout(cloudPushTimerRef.current);
        cloudPushTimerRef.current = null;
      }
      const mergedPending = pendingCloudPushRef.current;
      pendingCloudPushRef.current = {};
      const payload: WorkspacePayload = {
        accounts,
        transactions,
        categories,
        splitBills,
        preferences: currentPreferences(),
        ...mergedPending,
      };
      setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
      void pushWorkspaceToCloud(uid, payload)
        .then(() => {
          if (activeUidRef.current === uid) {
            setSyncStatus(navigator.onLine ? 'synced' : 'offline');
          }
        })
        .catch(() => {
          if (activeUidRef.current === uid) setSyncStatus('offline');
        });
    }

    playSaveChime();
    triggerHaptic(hapticEnabled);
    showToast(t.savedToast);
  };

  const handleSaveProfile = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(nextProfile));
    } catch {
      // ignore
    }
    if (user && cloudReadyRef.current) {
      void pushUserProfileToCloud(user.uid, nextProfile);
    }
    playSaveChime();
    triggerHaptic(hapticEnabled);
    showToast(t.profileSavedToast);
  };

  const handleDownloadBackup = () => {
    const nowIso = new Date().toISOString();
    const backup = {
      app: 'Pite San (ပိုက်ဆံ)',
      version: '1.0.0',
      exportedAt: nowIso,
      accounts,
      transactions,
      splitBills,
      categories,
      profile: {
        ...profile,
        email: profile.email || user?.email || '',
      },
      preferences: currentPreferences(),
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pite-san-backup-${nowIso.slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setLastBackupDate(nowIso);
    try {
      localStorage.setItem(STORAGE_LAST_BACKUP_KEY, nowIso);
    } catch {
      // ignore
    }
    playSaveChime();
    triggerHaptic(hapticEnabled);
    showToast(t.savedToast);
  };

  const handleFactoryReset = () => {
    const uid = activeUidRef.current;
    const cleanPayload = applyCleanWorkspaceState({ clearStorage: true });

    if (uid && cloudReadyRef.current) {
      setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
      void (async () => {
        await deleteUserCloudData(uid);
        try {
          await pushWorkspaceToCloud(uid, cleanPayload);
          if (activeUidRef.current === uid) {
            setSyncStatus(navigator.onLine ? 'synced' : 'offline');
          }
        } catch {
          if (activeUidRef.current === uid) setSyncStatus('offline');
        }
      })();
      if (user) {
        void pushUserProfileToCloud(uid, EMPTY_PROFILE);
      }
    }
    playSaveChime();
    triggerHaptic(hapticEnabled);
    showToast(t.savedToast);
  };

  const handleDeleteUserAccount = async (password?: string): Promise<DeleteAccountResult> => {
    const currentUser = auth?.currentUser ?? null;
    try {
      if (currentUser) {
        const hasPasswordProvider = currentUser.providerData.some(
          (provider) => provider.providerId === 'password'
        );
        let reauthenticated = false;

        if (password && hasPasswordProvider && currentUser.email) {
          const credential = EmailAuthProvider.credential(currentUser.email, password);
          await reauthenticateWithCredential(currentUser, credential);
          reauthenticated = true;
        }

        // Firestore data must be removed while still authenticated.
        await deleteUserCloudData(currentUser.uid);

        try {
          await deleteUser(currentUser);
        } catch (err) {
          const code = (err as { code?: string }).code;
          if (code === 'auth/requires-recent-login' && !reauthenticated) {
            if (hasPasswordProvider) {
              return {
                ok: false,
                needsPassword: true,
                error: t.deleteAccountReauthNote,
              };
            }
            if (googleProvider) {
              await reauthenticateWithPopup(currentUser, googleProvider);
              await deleteUser(currentUser);
            } else {
              return {
                ok: false,
                error: 'Please sign out and sign in again before deleting your account.',
              };
            }
          } else {
            throw err;
          }
        }
      }

      applyCleanWorkspaceState({ clearStorage: true });
      setTutorialOpen(false);
      if (auth) {
        await signOut(auth).catch(() => undefined);
      }
      clearLocalWorkspaceStorage();
      triggerHaptic(hapticEnabled);
      return { ok: true };
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/requires-recent-login') {
        return { ok: false, needsPassword: true, error: t.deleteAccountReauthNote };
      }
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        return { ok: false, needsPassword: true, error: 'Incorrect password. Please try again.' };
      }
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Could not delete account.',
      };
    }
  };

  const closeTutorial = () => {
    setTutorialOpen(false);
    try {
      localStorage.setItem(STORAGE_ONBOARDING_KEY, '1');
    } catch {
      // ignore
    }
  };

  // Financial summaries grouped strictly by native currency
  const currencyGroups = useMemo<CurrencyTotals[]>(() => {
    const map = new Map<CurrencyCode, CurrencyTotals>();
    const ensure = (code: CurrencyCode): CurrencyTotals => {
      let entry = map.get(code);
      if (!entry) {
        entry = {
          currency: code,
          liquidTotal: 0,
          owedToYou: 0,
          youOwe: 0,
          netWorth: 0,
        };
        map.set(code, entry);
      }
      return entry;
    };

    for (const acc of accounts) {
      if (acc.kind === 'partner') {
        const entries = acc.partnerEntries ?? [];
        for (const entry of entries) {
          const group = ensure(entry.currency);
          if (entry.netDelta >= 0) group.owedToYou += entry.netDelta;
          else group.youOwe += Math.abs(entry.netDelta);
        }
        if (entries.length === 0 && Math.abs(acc.balance) > 0.001) {
          const group = ensure(acc.currency);
          if (acc.balance > 0) group.owedToYou += acc.balance;
          else group.youOwe += Math.abs(acc.balance);
        }
      } else {
        ensure(acc.currency).liquidTotal += acc.balance;
      }
    }

    const list = Array.from(map.values());
    for (const group of list) {
      group.netWorth = group.liquidTotal + group.owedToYou - group.youOwe;
    }
    if (list.length === 0) {
      list.push({
        currency,
        liquidTotal: 0,
        owedToYou: 0,
        youOwe: 0,
        netWorth: 0,
      });
    }
    list.sort((a, b) => {
      if (a.currency === currency && b.currency !== currency) return -1;
      if (b.currency === currency && a.currency !== currency) return 1;
      return Math.abs(b.netWorth) - Math.abs(a.netWorth);
    });
    return list;
  }, [accounts, currency]);

  const statementBalance = useMemo(
    () =>
      currencyGroups.reduce(
        (sum, group) => sum + convertCurrency(group.netWorth, group.currency, currency),
        0
      ),
    [currencyGroups, currency]
  );

  const monthlyBudgetAmount = useMemo(
    () =>
      monthlyBudget ? convertCurrency(monthlyBudget.amount, monthlyBudget.currency, currency) : 0,
    [monthlyBudget, currency]
  );

  const recentAccountId = useMemo(() => {
    const sorted = [...transactions].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    for (const tx of sorted) {
      if (accounts.some((acc) => acc.id === tx.accountId)) {
        return tx.accountId;
      }
    }
    return null;
  }, [transactions, accounts]);

  const frequentCategoryIds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'transfer') continue;
      counts.set(tx.categoryId, (counts.get(tx.categoryId) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4)
      .map(([id]) => id);
  }, [transactions]);

  const standardAccounts = useMemo(
    () => accounts.filter((acc) => acc.kind === 'standard'),
    [accounts]
  );

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (filterTab === 'standard' && acc.kind !== 'standard') return false;
      if (filterTab === 'partner' && acc.kind !== 'partner') return false;
      if (!q) return true;
      const displayName = getAccountDisplayName(acc, t).toLowerCase();
      return (
        displayName.includes(q) ||
        acc.name.toLowerCase().includes(q) ||
        (acc.note?.toLowerCase().includes(q) ?? false) ||
        (acc.partnerRelation?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [accounts, filterTab, searchQuery, t]);

  const monthTransactions = useMemo(
    () => transactions.filter((tx) => tx.date.startsWith(activeMonth)),
    [transactions, activeMonth]
  );

  const calendarFilteredTransactions = useMemo(() => {
    if (!selectedCalendarDate) return monthTransactions;
    return monthTransactions.filter((tx) => tx.date === selectedCalendarDate);
  }, [monthTransactions, selectedCalendarDate]);

  const monthlySummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of monthTransactions) {
      const amt = convertCurrency(tx.amount, tx.currency, currency);
      if (tx.type === 'income') income += amt;
      else if (tx.type === 'expense') expense += amt;
    }
    return { income, expense, net: income - expense };
  }, [monthTransactions, currency]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) =>
        a.date !== b.date
          ? b.date.localeCompare(a.date)
          : b.createdAt.localeCompare(a.createdAt)
      )
      .slice(0, 4);
  }, [transactions]);

  const activeLedgerPartner = useMemo(
    () => accounts.find((acc) => acc.id === ledgerPartnerId && acc.kind === 'partner') ?? null,
    [accounts, ledgerPartnerId]
  );

  const activeVoucherBill = useMemo(
    () => splitBills.find((b) => b.id === voucherBillId) ?? null,
    [splitBills, voucherBillId]
  );

  // Notification & Reminder Center helpers
  const unpaidBillsCount = useMemo(
    () =>
      splitBills.filter((bill) =>
        bill.participants.some((p) => !p.isMe && !p.paid)
      ).length,
    [splitBills]
  );

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const loggedToday = useMemo(
    () => transactions.some((tx) => tx.date === todayDateStr),
    [transactions, todayDateStr]
  );
  const activeNotificationCount = unpaidBillsCount + (loggedToday ? 0 : 1);

  const sendBrowserNotification = (title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/icon-192.png',
          })
        )
        .catch(() => {
          new Notification(title, { body, icon: '/icon-192.png' });
        });
    } else {
      new Notification(title, { body, icon: '/icon-192.png' });
    }
  };

  const triggerReminderNotification = () => {
    const unpaidMsg =
      unpaidBillsCount > 0
        ? `${unpaidBillsCount} ${t.unpaidSplitRemindersTitle.toLowerCase()}`
        : t.noUnpaidSplitReminders;
    const dailyMsg = loggedToday ? t.dailyLogDone : t.dailyLogPending;
    sendBrowserNotification(`${t.appName} — ${t.notificationsTitle}`, `${dailyMsg} · ${unpaidMsg}`);
  };

  // Automatic daily reminder check while app is open
  useEffect(() => {
    if (!dailyReminderEnabled) return;
    const checkReminder = () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      const now = new Date();
      const today = now.toISOString().slice(0, 10);
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      if (hhmm < dailyReminderTime) return;
      try {
        if (localStorage.getItem(STORAGE_LAST_NOTIF_DATE_KEY) === today) return;
      } catch {
        // ignore
      }

      if (!loggedToday || unpaidBillsCount > 0) {
        triggerReminderNotification();
        try {
          localStorage.setItem(STORAGE_LAST_NOTIF_DATE_KEY, today);
        } catch {
          // ignore
        }
      }
    };

    checkReminder();
    const interval = setInterval(checkReminder, 60_000);
    return () => clearInterval(interval);
  }, [dailyReminderEnabled, dailyReminderTime, loggedToday, unpaidBillsCount]);

  // Account CRUD handlers
  const handleSaveAccount = (payload: {
    id?: string;
    name: string;
    kind: AccountKind;
    category: Account['category'];
    icon: Account['icon'];
    accent: Account['accent'];
    balanceInActiveCurrency: number;
    balanceChanged: boolean;
    note: string;
    partnerRelation: string;
    phone: string;
  }) => {
    const now = new Date().toISOString();

    if (payload.id) {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== payload.id) return acc;

          const clearDefaultKey =
            (acc.defaultNameKey === 'cash' &&
              payload.name !== t.defaultNames.cash &&
              payload.name.toLowerCase() !== 'cash') ||
            (acc.defaultNameKey === 'bank' &&
              payload.name !== t.defaultNames.bank &&
              payload.name.toLowerCase() !== 'bank');

          if (acc.kind === 'partner') {
            let nextEntries = acc.partnerEntries ?? [];
            if (payload.balanceChanged) {
              const currentBal = getAccountBalanceInCurrency(acc, currency);
              const diff = payload.balanceInActiveCurrency - currentBal;
              if (Math.abs(diff) > 0.001) {
                nextEntries = [
                  ...nextEntries,
                  {
                    id: `pe-${Date.now()}`,
                    type: 'adjustment',
                    netDelta: diff,
                    currency,
                    note: t.entryTypes.adjustment,
                    date: now.slice(0, 10),
                  },
                ];
              }
            }
            return {
              ...acc,
              name: payload.name,
              icon: payload.icon,
              accent: payload.accent,
              note: payload.note || undefined,
              partnerRelation: payload.partnerRelation || undefined,
              phone: payload.phone || undefined,
              partnerEntries: nextEntries,
              updatedAt: now,
            };
          }

          return {
            ...acc,
            name: payload.name,
            defaultNameKey: clearDefaultKey ? undefined : acc.defaultNameKey,
            category: payload.category,
            icon: payload.icon,
            accent: payload.accent,
            balance: payload.balanceChanged ? payload.balanceInActiveCurrency : acc.balance,
            currency: payload.balanceChanged ? currency : acc.currency,
            note: payload.note || undefined,
            updatedAt: now,
          };
        })
      );
      return;
    }

    const newId = `acc-${Date.now()}`;
    if (payload.kind === 'partner') {
      const initialEntries: PartnerLedgerEntry[] =
        Math.abs(payload.balanceInActiveCurrency) > 0.001
          ? [
              {
                id: `pe-${Date.now()}`,
                type: payload.balanceInActiveCurrency > 0 ? 'lent' : 'borrowed',
                netDelta: payload.balanceInActiveCurrency,
                currency,
                note:
                  payload.balanceInActiveCurrency > 0
                    ? t.partnerDirectionLent
                    : t.partnerDirectionOwed,
                date: now.slice(0, 10),
              },
            ]
          : [];

      const created: Account = {
        id: newId,
        name: payload.name,
        kind: 'partner',
        category: 'partner',
        icon: payload.icon,
        accent: payload.accent,
        balance: payload.balanceInActiveCurrency,
        currency,
        partnerRelation: payload.partnerRelation || undefined,
        phone: payload.phone || undefined,
        note: payload.note || undefined,
        partnerEntries: initialEntries,
        updatedAt: now,
      };
      setAccounts((prev) => [...prev, created]);
    } else {
      const created: Account = {
        id: newId,
        name: payload.name,
        kind: 'standard',
        category: payload.category,
        icon: payload.icon,
        accent: payload.accent,
        balance: payload.balanceInActiveCurrency,
        currency,
        note: payload.note || undefined,
        updatedAt: now,
      };
      setAccounts((prev) => [...prev, created]);
    }
    playSaveChime();
  };

  const handleDeleteAccount = (accountId: string) => {
    playPop();
    setAccounts((prev) => prev.filter((acc) => acc.id !== accountId));
    if (ledgerPartnerId === accountId) setLedgerPartnerId(null);
  };

  const handleAdjustStandardBalance = (
    accountId: string,
    newBalanceInActiveCurrency: number
  ) => {
    playSaveChime();
    const now = new Date().toISOString();
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId
          ? { ...acc, balance: newBalanceInActiveCurrency, currency, updatedAt: now }
          : acc
      )
    );
  };

  const handleAddPartnerEntry = (
    partnerId: string,
    entry: Omit<PartnerLedgerEntry, 'id'>,
    linkedAccountDelta?: { accountId: string; deltaInEntryCurrency: number }
  ) => {
    const now = new Date().toISOString();
    const newEntry: PartnerLedgerEntry = {
      ...entry,
      id: `pe-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === partnerId) {
          return {
            ...acc,
            partnerEntries: [...(acc.partnerEntries ?? []), newEntry],
            updatedAt: now,
          };
        }
        if (linkedAccountDelta && acc.id === linkedAccountDelta.accountId) {
          const deltaInAccCurrency = convertCurrency(
            linkedAccountDelta.deltaInEntryCurrency,
            entry.currency,
            acc.currency
          );
          return {
            ...acc,
            balance: acc.balance + deltaInAccCurrency,
            updatedAt: now,
          };
        }
        return acc;
      })
    );
    if (entry.type === 'repayment_received' || entry.type === 'borrowed') {
      playCoinChime();
    } else {
      playSaveChime();
    }
  };

  const handleDeletePartnerEntry = (partnerId: string, entryId: string) => {
    playPop();
    const now = new Date().toISOString();
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== partnerId) return acc;
        return {
          ...acc,
          partnerEntries: (acc.partnerEntries ?? []).filter((e) => e.id !== entryId),
          updatedAt: now,
        };
      })
    );
  };

  // Transaction CRUD with automatic account balance synchronization
  const handleSaveTransaction = (
    payload: Omit<Transaction, 'id' | 'createdAt'> & { id?: string }
  ) => {
    if (payload.id) {
      const prevTx = transactions.find((item) => item.id === payload.id);
      if (!prevTx) return;
      const updatedTx: Transaction = {
        ...prevTx,
        ...payload,
        id: prevTx.id,
      };
      setTransactions((prev) =>
        prev.map((item) => (item.id === updatedTx.id ? updatedTx : item))
      );
      setAccounts((prev) => applyTransactionEditToAccounts(prev, prevTx, updatedTx));
      setActiveMonth(updatedTx.date.slice(0, 7));
      if (updatedTx.type === 'income') {
        playCoinChime();
        triggerCelebration('emerald');
      } else if (updatedTx.type === 'expense') {
        playExpensePluck();
      } else {
        playSaveChime();
      }
      return;
    }

    const newTx: Transaction = {
      ...payload,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    setAccounts((prev) => syncAccountsForTransaction(prev, newTx, 1));
    setActiveMonth(newTx.date.slice(0, 7));
    if (newTx.type === 'income') {
      playCoinChime();
      triggerCelebration('emerald');
    } else if (newTx.type === 'expense') {
      playExpensePluck();
    } else {
      playSaveChime();
    }
  };

  const handleDeleteTransaction = (txId: string) => {
    const target = transactions.find((item) => item.id === txId);
    if (!target) return;
    playPop();
    setTransactions((prev) => prev.filter((item) => item.id !== txId));
    setAccounts((prev) => syncAccountsForTransaction(prev, target, -1));
  };

  // Category CRUD
  const handleSaveCategory = (
    catPayload: Omit<TransactionCategory, 'id'> & { id?: string }
  ) => {
    if (catPayload.id) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === catPayload.id
            ? {
                ...cat,
                name: catPayload.name,
                defaultKey: undefined,
                kind: catPayload.kind,
                icon: catPayload.icon,
                accent: catPayload.accent,
              }
            : cat
        )
      );
      return;
    }

    const created: TransactionCategory = {
      id: `cat-${Date.now()}`,
      name: catPayload.name,
      kind: catPayload.kind,
      icon: catPayload.icon,
      accent: catPayload.accent,
    };
    setCategories((prev) => [...prev, created]);
    playSaveChime();
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (categories.length <= 1) return;
    playPop();
    const fallback = categories.find((c) => c.id !== categoryId) ?? categories[0];
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    if (fallback) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.categoryId === categoryId ? { ...tx, categoryId: fallback.id } : tx
        )
      );
    }
  };

  // Split Bill CRUD + Debt Repayment Sync
  const handleSaveSplitBill = (
    payload: Omit<SplitBill, 'id' | 'createdAt'> & { id?: string },
    options: { recordOnPayingAccount: boolean }
  ) => {
    const now = new Date().toISOString();

    if (payload.id) {
      setSplitBills((prev) =>
        prev.map((b) =>
          b.id === payload.id
            ? {
                ...b,
                ...payload,
                id: b.id,
              }
            : b
        )
      );
      return;
    }

    const billId = `sb-${Date.now()}`;
    let expenseTxId: string | undefined;
    let syncedPartners = false;
    let nextAccounts = accounts;

    if (options.recordOnPayingAccount && payload.paidByAccountId) {
      const expenseCategory =
        categories.find((c) => c.id === 'cat-food') ??
        categories.find((c) => c.kind === 'expense' || c.kind === 'both') ??
        categories[0];

      const expenseTx: Transaction = {
        id: `tx-sb-${Date.now()}`,
        type: 'expense',
        amount: payload.totalAmount,
        currency: payload.currency,
        accountId: payload.paidByAccountId,
        categoryId: expenseCategory?.id ?? 'cat-food',
        note: `${t.navSplitBills}: ${payload.title}`,
        date: payload.date,
        createdAt: now,
      };
      expenseTxId = expenseTx.id;
      setTransactions((prev) => [expenseTx, ...prev]);
      nextAccounts = syncAccountsForTransaction(nextAccounts, expenseTx, 1);

      // Sync unpaid linked partner shares onto their Partner ledger
      const partnerParticipants = payload.participants.filter(
        (p) => !p.isMe && p.partnerAccountId && p.shareAmount > 0
      );
      if (partnerParticipants.length > 0) {
        syncedPartners = true;
        nextAccounts = nextAccounts.map((acc) => {
          const match = partnerParticipants.find((p) => p.partnerAccountId === acc.id);
          if (!match) return acc;
          const entry: PartnerLedgerEntry = {
            id: `sb-${billId}-${match.id}`,
            type: 'shared_you_paid',
            netDelta: match.shareAmount,
            totalAmount: payload.totalAmount,
            currency: payload.currency,
            note: payload.title,
            date: payload.date,
          };
          return {
            ...acc,
            partnerEntries: [...(acc.partnerEntries ?? []), entry],
            updatedAt: now,
          };
        });
      }

      setAccounts(nextAccounts);
    }

    const createdBill: SplitBill = {
      ...payload,
      id: billId,
      expenseTransactionId: expenseTxId,
      syncedPartnerShares: syncedPartners,
      createdAt: now,
    };

    setSplitBills((prev) => [createdBill, ...prev]);
    setVoucherParticipantId(null);
    setVoucherBillId(createdBill.id);
    playSaveChime();
  };

  const handleDeleteSplitBill = (billId: string) => {
    const target = splitBills.find((b) => b.id === billId);
    if (!target) return;
    playPop();

    setSplitBills((prev) => prev.filter((b) => b.id !== billId));
    if (voucherBillId === billId) setVoucherBillId(null);

    if (target.expenseTransactionId) {
      const expTx = transactions.find((tx) => tx.id === target.expenseTransactionId);
      if (expTx) {
        setTransactions((prev) => prev.filter((tx) => tx.id !== expTx.id));
        setAccounts((prev) => syncAccountsForTransaction(prev, expTx, -1));
      }
    }

    if (target.syncedPartnerShares) {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.kind !== 'partner' || !acc.partnerEntries) return acc;
          return {
            ...acc,
            partnerEntries: acc.partnerEntries.filter(
              (e) => !e.id.startsWith(`sb-${billId}-`)
            ),
          };
        })
      );
    }
  };

  const handleMarkParticipantPaid = (
    billId: string,
    participantId: string,
    receivingAccountId: string
  ) => {
    const bill = splitBills.find((b) => b.id === billId);
    if (!bill) return;
    const participant = bill.participants.find((p) => p.id === participantId);
    if (!participant || participant.paid) return;

    const now = new Date().toISOString();
    const todayStr = now.slice(0, 10);

    const partnerAccount = participant.partnerAccountId
      ? accounts.find(
          (a) => a.id === participant.partnerAccountId && a.kind === 'partner'
        )
      : undefined;

    const giftCategory =
      categories.find((c) => c.id === 'cat-gifts') ??
      categories.find((c) => c.kind === 'income' || c.kind === 'both') ??
      categories[0];

    let repaymentTx: Transaction;
    if (bill.syncedPartnerShares && partnerAccount) {
      // Transfer from Partner -> Receiving account settles partner ledger & increases receiving account
      repaymentTx = {
        id: `tx-repay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'transfer',
        amount: participant.shareAmount,
        currency: bill.currency,
        accountId: partnerAccount.id,
        toAccountId: receivingAccountId,
        categoryId: giftCategory?.id ?? 'cat-gifts',
        note: `${bill.title} (${participant.name})`,
        date: todayStr,
        createdAt: now,
      };
    } else {
      repaymentTx = {
        id: `tx-repay-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        type: 'income',
        amount: participant.shareAmount,
        currency: bill.currency,
        accountId: receivingAccountId,
        categoryId: giftCategory?.id ?? 'cat-gifts',
        note: `${bill.title} · ${participant.name}`,
        date: todayStr,
        createdAt: now,
      };
    }

    setTransactions((prev) => [repaymentTx, ...prev]);
    setAccounts((prev) => syncAccountsForTransaction(prev, repaymentTx, 1));
    setSplitBills((prev) =>
      prev.map((b) => {
        if (b.id !== billId) return b;
        return {
          ...b,
          participants: b.participants.map((p) =>
            p.id === participantId
              ? {
                  ...p,
                  paid: true,
                  paidAt: now,
                  receivedAccountId: receivingAccountId,
                  repaymentTransactionId: repaymentTx.id,
                }
              : p
          ),
        };
      })
    );
    playSaveChime();
    triggerCelebration('amber');
  };

  const openCreateAccountModal = (kind: AccountKind) => {
    setEditingAccount(null);
    setFormInitialKind(kind);
    setFormOpen(true);
  };

  const openNewTransactionModal = (date?: string) => {
    setEditingTransaction(null);
    setTxDefaultDate(date ?? null);
    setTxPrefill(null);
    setTxModalOpen(true);
  };

  const handleVoiceTranscript = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const parse = parseSmartLog(trimmed, {
      accounts,
      categories,
      recentAccountId,
      currency,
    });
    setVoiceSheetOpen(false);
    setEditingTransaction(null);
    setTxDefaultDate(null);
    setTxPrefill({ text: trimmed, parse });
    setTxModalOpen(true);
  };

  // Handle PWA manifest shortcuts (?shortcut=expense|voice|split) once on load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const shortcut = params.get('shortcut');
      if (!shortcut) return;
      if (shortcut === 'expense') {
        openNewTransactionModal();
      } else if (shortcut === 'voice') {
        setVoiceSheetOpen(true);
      } else if (shortcut === 'split') {
        setMainTab('split');
      }
      params.delete('shortcut');
      const query = params.toString();
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // ignore URL parsing issues
    }
    // Intentionally run once on mount for manifest shortcut launches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveMonthlyBudget = (amount: number | null) => {
    if (amount === null || !Number.isFinite(amount) || amount <= 0) {
      setMonthlyBudget(null);
      try {
        localStorage.removeItem(STORAGE_MONTHLY_BUDGET_KEY);
      } catch {
        // ignore
      }
      triggerHaptic(hapticEnabled);
      return;
    }
    const next: MonthlyBudgetSetting = { amount, currency };
    setMonthlyBudget(next);
    try {
      localStorage.setItem(STORAGE_MONTHLY_BUDGET_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    playSaveChime();
    triggerHaptic(hapticEnabled);
  };

  return (
    <div className="suu-ambient-bg min-h-dvh text-slate-800">
      <FestivalAmbient enabled={seasonalEffectsEnabled} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-20">
        <HeaderBar
          onSave={handleManualSave}
          colorMode={colorMode}
          onToggleColorMode={() => {
            playThemeSwitch();
            setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
          }}
          privacyMode={privacyMode}
          onTogglePrivacy={() => {
            playClick();
            setPrivacyMode((prev) => !prev);
          }}
          notificationCount={activeNotificationCount}
          onOpenNotifications={() => {
            playClick();
            setNotifModalOpen(true);
          }}
          onOpenSettings={() => {
            playClick();
            setSettingsOpen(true);
          }}
          syncStatus={syncStatus}
          onOpenCloudSync={() => {
            playClick();
            setCloudModalOpen(true);
          }}
          t={t}
        />

        {/* Primary View Navigation + Global Quick Log CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav
            aria-label="Primary sections"
            className="neu-inset p-1.5 rounded-2xl inline-flex flex-wrap items-center gap-1"
          >
            {(
              [
                { key: 'accounts', label: t.navAccounts, icon: Wallet },
                { key: 'transactions', label: t.navTransactions, icon: LayoutList },
                { key: 'calendar', label: t.navCalendar, icon: CalendarDays },
                { key: 'split', label: t.navSplitBills, icon: Receipt },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = mainTab === item.key;
              return (
                <motion.button
                  key={item.key}
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                  onClick={() => {
                    playSwoosh();
                    setMainTab(item.key);
                  }}
                  className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    active ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="main-nav-pill"
                      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                      className="absolute inset-0 rounded-xl bg-white/95 shadow-xs border border-white"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </motion.button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 ml-auto">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setPaymentSettingsOpen(true)}
              className="neu-btn px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer"
              title={t.paymentSettings}
            >
              <Landmark className="w-4 h-4 text-sky-600" />
              <span className="hidden md:inline">{t.paymentSettings}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setCategoryManagerOpen(true)}
              className="neu-btn px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer"
            >
              <Tags className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">{t.manageCategories}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() =>
                openNewTransactionModal(
                  mainTab === 'calendar' ? selectedCalendarDate ?? undefined : undefined
                )
              }
              className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.logTransaction}</span>
            </motion.button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* ACCOUNTS VIEW */}
          {mainTab === 'accounts' && (
            <motion.div
              key="view-accounts"
              initial={{ opacity: 0, y: 12, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.995 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32, opacity: { duration: 0.18 } }}
              className="space-y-8"
            >
              <SummaryHero
                currency={currency}
                groups={currencyGroups}
                privacyMode={privacyMode}
                t={t}
              />

              <div className="mb-7">
                <MonthlyInsightsCard
                  transactions={monthTransactions}
                  categories={categories}
                  currency={currency}
                  budgetAmount={monthlyBudgetAmount}
                  privacyMode={privacyMode}
                  t={t}
                  onSaveBudget={handleSaveMonthlyBudget}
                />
              </div>

              {/* Accounts Toolbar & Grid */}
              <section className="space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">
                      {t.accountsTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {t.accountsSubtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => openCreateAccountModal('partner')}
                      className="neu-btn px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-rose-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>{t.addPartner}</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => openCreateAccountModal('standard')}
                      className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.addAccount}</span>
                    </motion.button>
                  </div>
                </div>

                {/* Filter Pills & Search */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="neu-inset p-1 rounded-2xl inline-flex items-center gap-1 self-start">
                    {(
                      [
                        { key: 'all', label: t.filterAll },
                        { key: 'standard', label: t.filterPersonal },
                        { key: 'partner', label: t.filterPartner },
                      ] as const
                    ).map((tab) => {
                      const active = filterTab === tab.key;
                      return (
                        <motion.button
                          key={tab.key}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                          onClick={() => setFilterTab(tab.key)}
                          className={`relative px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'text-slate-800'
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="filter-tab-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-xl bg-white/90 shadow-xs border border-white"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full neu-inset rounded-2xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                    />
                  </div>
                </div>

                {/* Accounts Grid */}
                {filteredAccounts.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-neu rounded-3xl p-10 text-center"
                  >
                    <div className="neu-icon-well w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-slate-400 mb-3">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-700">{t.emptyTitle}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {t.emptySubtitle}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    layout
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredAccounts.map((account) => (
                        <AccountCard
                          key={account.id}
                          account={account}
                          currency={currency}
                          lang={lang}
                          privacyMode={privacyMode}
                          t={t}
                          onEdit={(acc) => {
                            setEditingAccount(acc);
                            setFormOpen(true);
                          }}
                          onAdjust={(acc) => setAdjustingAccount(acc)}
                          onOpenLedger={(acc) => setLedgerPartnerId(acc.id)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </section>

              {/* Recent Activity Preview Card */}
              <section className="glass-neu rounded-3xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="text-base font-bold text-slate-800">
                    {t.recentActivityTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMainTab('transactions')}
                    className="text-xs font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
                  >
                    {t.viewAllTransactions} →
                  </button>
                </div>
                <DayByDayFeed
                  transactions={recentTransactions}
                  accounts={accounts}
                  categories={categories}
                  currency={currency}
                  lang={lang}
                  privacyMode={privacyMode}
                  selectedDate={null}
                  t={t}
                  onEdit={(tx) => {
                    setEditingTransaction(tx);
                    setTxModalOpen(true);
                  }}
                  onDelete={handleDeleteTransaction}
                  onAddNew={() => openNewTransactionModal()}
                />
              </section>
            </motion.div>
          )}

          {/* TRANSACTIONS & CATEGORY BREAKDOWN VIEW */}
          {mainTab === 'transactions' && (
            <motion.div
              key="view-transactions"
              initial={{ opacity: 0, y: 12, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.995 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32, opacity: { duration: 0.18 } }}
              className="space-y-6"
            >
              {/* Month Header + Monthly Income / Expense / Net Strip */}
              <section className="glass-neu rounded-3xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">
                      {t.transactionsTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                      {t.transactionsSubtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => {
                        playClick();
                        setStatementModalOpen(true);
                      }}
                      className="neu-btn px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-sky-600" />
                      <span>{t.sharePhotoStatement}</span>
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => setActiveMonth((m) => shiftMonthKey(m, -1))}
                      className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </motion.button>
                    <span className="neu-inset px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-800 min-w-[140px] text-center">
                      {formatMonthHeading(activeMonth, lang)}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => setActiveMonth((m) => shiftMonthKey(m, 1))}
                      className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <div className="neu-inset rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                      <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                      <span>{t.monthlyIncome}</span>
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-emerald-700 tabular-nums">
                      {privacyMode ? '••••••' : <AnimatedNumber value={monthlySummary.income} currency={currency} />}
                    </div>
                  </div>

                  <div className="neu-inset rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                      <ArrowUpRight className="w-4 h-4 text-rose-600" />
                      <span>{t.monthlyExpense}</span>
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-rose-700 tabular-nums">
                      {privacyMode ? '••••••' : <AnimatedNumber value={monthlySummary.expense} currency={currency} />}
                    </div>
                  </div>

                  <div className="neu-inset rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                      <SlidersHorizontal className="w-4 h-4 text-sky-600" />
                      <span>{t.monthlyNet}</span>
                    </div>
                    <div
                      className={`text-lg sm:text-xl font-bold tabular-nums ${
                        monthlySummary.net >= 0 ? 'text-slate-800' : 'text-rose-700'
                      }`}
                    >
                      {privacyMode ? (
                        '••••••'
                      ) : (
                        <AnimatedNumber
                          value={monthlySummary.net}
                          currency={currency}
                          showPlus
                        />
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <DayByDayFeed
                    transactions={monthTransactions}
                    accounts={accounts}
                    categories={categories}
                    currency={currency}
                    lang={lang}
                    privacyMode={privacyMode}
                    selectedDate={null}
                    t={t}
                    onEdit={(tx) => {
                      setEditingTransaction(tx);
                      setTxModalOpen(true);
                    }}
                    onDelete={handleDeleteTransaction}
                    onAddNew={() => openNewTransactionModal()}
                  />
                </div>

                <div className="lg:col-span-5 lg:sticky lg:top-6">
                  <CategoryBreakdownCard
                    transactions={monthTransactions}
                    categories={categories}
                    currency={currency}
                    privacyMode={privacyMode}
                    t={t}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* MONTHLY CALENDAR VIEW */}
          {mainTab === 'calendar' && (
            <motion.div
              key="view-calendar"
              initial={{ opacity: 0, y: 12, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.995 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32, opacity: { duration: 0.18 } }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-7 space-y-6">
                <div className="flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                    type="button"
                    onClick={() => {
                      playClick();
                      setStatementModalOpen(true);
                    }}
                    className="neu-btn px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-sky-600" />
                    <span>{t.sharePhotoStatement}</span>
                  </motion.button>
                </div>
                <MonthlyCalendarView
                  monthKey={activeMonth}
                  onChangeMonth={setActiveMonth}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={setSelectedCalendarDate}
                  transactions={transactions}
                  currency={currency}
                  lang={lang}
                  privacyMode={privacyMode}
                  t={t}
                  onAddOnDay={(date) => openNewTransactionModal(date)}
                />

                <CategoryBreakdownCard
                  transactions={monthTransactions}
                  categories={categories}
                  currency={currency}
                  privacyMode={privacyMode}
                  t={t}
                />
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm sm:text-base font-bold text-slate-800">
                    {selectedCalendarDate
                      ? `${t.showingDayPrefix}: ${selectedCalendarDate}`
                      : `${t.dayFeedTitle} · ${formatMonthHeading(activeMonth, lang)}`}
                  </h3>
                  {selectedCalendarDate && (
                    <button
                      type="button"
                      onClick={() => setSelectedCalendarDate(null)}
                      className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                    >
                      {t.allMonthTransactions}
                    </button>
                  )}
                </div>

                <DayByDayFeed
                  transactions={calendarFilteredTransactions}
                  accounts={accounts}
                  categories={categories}
                  currency={currency}
                  lang={lang}
                  privacyMode={privacyMode}
                  selectedDate={selectedCalendarDate}
                  t={t}
                  onEdit={(tx) => {
                    setEditingTransaction(tx);
                    setTxModalOpen(true);
                  }}
                  onDelete={handleDeleteTransaction}
                  onAddNew={(date) => openNewTransactionModal(date)}
                  onClearDayFilter={() => setSelectedCalendarDate(null)}
                />
              </div>
            </motion.div>
          )}

          {/* SPLIT BILLS & WHATSAPP VOUCHER VIEW */}
          {mainTab === 'split' && (
            <motion.div
              key="view-split"
              initial={{ opacity: 0, y: 12, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.995 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32, opacity: { duration: 0.18 } }}
            >
              <SplitBillsView
                bills={splitBills}
                accounts={accounts}
                currency={currency}
                lang={lang}
                t={t}
                onCreateBill={() => {
                  setEditingSplitBill(null);
                  setSplitModalOpen(true);
                }}
                onEditBill={(bill) => {
                  setEditingSplitBill(bill);
                  setSplitModalOpen(true);
                }}
                onDeleteBill={handleDeleteSplitBill}
                onOpenVoucher={(bill, participantId) => {
                  setVoucherParticipantId(participantId ?? null);
                  setVoucherBillId(bill.id);
                }}
                onOpenPaymentSettings={() => setPaymentSettingsOpen(true)}
                onMarkParticipantPaid={handleMarkParticipantPaid}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick-Add / Push-to-Talk FAB — tap for form, hold to speak */}
      <PushToTalkFab
        lang={lang}
        t={t}
        onTap={() =>
          openNewTransactionModal(
            mainTab === 'calendar' ? selectedCalendarDate ?? undefined : undefined
          )
        }
        onVoiceFinal={handleVoiceTranscript}
        onVoiceError={() => showToast(t.voiceMicErrorToast)}
      />

      <VoiceCaptureSheet
        isOpen={voiceSheetOpen}
        onClose={() => setVoiceSheetOpen(false)}
        autoStart
        lang={lang}
        t={t}
        onTranscript={handleVoiceTranscript}
        onManual={() => {
          setVoiceSheetOpen(false);
          openNewTransactionModal(
            mainTab === 'calendar' ? selectedCalendarDate ?? undefined : undefined
          );
        }}
      />

      {/* Modals */}
      <AccountFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingAccount={editingAccount}
        initialKind={formInitialKind}
        currency={currency}
        t={t}
        onSave={handleSaveAccount}
        onDelete={handleDeleteAccount}
      />

      <AdjustBalanceModal
        account={adjustingAccount}
        onClose={() => setAdjustingAccount(null)}
        currency={currency}
        t={t}
        onApply={handleAdjustStandardBalance}
      />

      <PartnerLedgerModal
        partner={activeLedgerPartner}
        standardAccounts={standardAccounts}
        onClose={() => setLedgerPartnerId(null)}
        currency={currency}
        lang={lang}
        t={t}
        onAddEntry={handleAddPartnerEntry}
        onDeleteEntry={handleDeletePartnerEntry}
      />

      <TransactionFormModal
        isOpen={txModalOpen}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTransaction(null);
          setTxPrefill(null);
        }}
        editingTransaction={editingTransaction}
        defaultDate={txDefaultDate}
        accounts={accounts}
        categories={categories}
        currency={currency}
        lang={lang}
        recentAccountId={recentAccountId}
        frequentCategoryIds={frequentCategoryIds}
        initialSmartText={txPrefill?.text ?? null}
        initialParse={txPrefill?.parse ?? null}
        geminiApiKey={geminiApiKey}
        t={t}
        onSave={handleSaveTransaction}
        onDelete={handleDeleteTransaction}
        onOpenCategoryManager={() => setCategoryManagerOpen(true)}
      />

      <CategoryManagerModal
        isOpen={categoryManagerOpen}
        onClose={() => setCategoryManagerOpen(false)}
        categories={categories}
        t={t}
        onSaveCategory={handleSaveCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <PaymentSettingsModal
        isOpen={paymentSettingsOpen}
        onClose={() => setPaymentSettingsOpen(false)}
        details={paymentDetails}
        t={t}
        onSave={(next) => {
          setPaymentDetails(next);
          playSaveChime();
        }}
      />

      <CloudSyncModal
        isOpen={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        user={user}
        syncStatus={syncStatus}
        t={t}
      />

      <NotificationCenterModal
        isOpen={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
        splitBills={splitBills}
        transactions={transactions}
        currency={currency}
        dailyReminderEnabled={dailyReminderEnabled}
        dailyReminderTime={dailyReminderTime}
        onToggleDailyReminder={setDailyReminderEnabled}
        onChangeDailyReminderTime={setDailyReminderTime}
        onTriggerTestNotification={triggerReminderNotification}
        onNavigateToSplitBills={() => setMainTab('split')}
        onOpenNewTransaction={() => openNewTransactionModal()}
        t={t}
      />

      <SplitBillFormModal
        isOpen={splitModalOpen}
        onClose={() => {
          setSplitModalOpen(false);
          setEditingSplitBill(null);
        }}
        editingBill={editingSplitBill}
        accounts={accounts}
        currency={currency}
        t={t}
        onSave={handleSaveSplitBill}
        onDelete={handleDeleteSplitBill}
      />

      <WhatsAppVoucherModal
        bill={activeVoucherBill}
        initialParticipantId={voucherParticipantId}
        onClose={() => {
          setVoucherBillId(null);
          setVoucherParticipantId(null);
        }}
        accounts={accounts}
        paymentDetails={paymentDetails}
        currency={currency}
        lang={lang}
        t={t}
        onOpenPaymentSettings={() => setPaymentSettingsOpen(true)}
      />

      <DateRangeStatementModal
        isOpen={statementModalOpen}
        onClose={() => setStatementModalOpen(false)}
        transactions={transactions}
        accounts={accounts}
        categories={categories}
        currency={currency}
        balance={statementBalance}
        defaultMonth={activeMonth}
        lang={lang}
        t={t}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        user={user}
        profile={profile}
        onSaveProfile={handleSaveProfile}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setAudioEngineEnabled(next);
          setSoundEnabled(next);
          if (next) {
            playClick();
            triggerHaptic(hapticEnabled);
          }
        }}
        hapticEnabled={hapticEnabled}
        onToggleHaptic={() => {
          const next = !hapticEnabled;
          setHapticsEnabled(next);
          setHapticEnabled(next);
          if (next) {
            triggerHaptic(true);
            playClick();
          }
        }}
        seasonalEffectsEnabled={seasonalEffectsEnabled}
        onToggleSeasonalEffects={() => {
          setSeasonalEffectsEnabled((prev) => !prev);
          if (hapticEnabled) triggerHaptic(true);
          playClick();
        }}
        theme={theme}
        onChangeTheme={(nextTheme) => {
          playThemeSwitch();
          setTheme(nextTheme);
        }}
        colorMode={colorMode}
        onChangeColorMode={(nextMode) => {
          playThemeSwitch();
          setColorMode(nextMode);
        }}
        lang={lang}
        onChangeLang={(nextLang) => {
          playClick();
          setLang(nextLang);
        }}
        currency={currency}
        onChangeCurrency={(nextCurrency) => {
          playClick();
          setCurrency(nextCurrency);
        }}
        syncStatus={syncStatus}
        onOpenCloudSync={() => {
          playClick();
          setCloudModalOpen(true);
        }}
        onDownloadBackup={handleDownloadBackup}
        lastBackupDate={lastBackupDate}
        onFactoryReset={handleFactoryReset}
        onDeleteAccount={handleDeleteUserAccount}
        onOpenTutorial={() => {
          setSettingsOpen(false);
          setTutorialOpen(true);
        }}
        geminiApiKey={geminiApiKey}
        onChangeGeminiApiKey={setGeminiApiKey}
        dailyReminderEnabled={dailyReminderEnabled}
        dailyReminderTime={dailyReminderTime}
        onToggleDailyReminder={setDailyReminderEnabled}
        onChangeDailyReminderTime={setDailyReminderTime}
      />

      <OnboardingTutorial isOpen={tutorialOpen} onClose={closeTutorial} t={t} />

      <InstallAppBanner promptEvent={deferredPrompt} onInstall={handleInstallPWA} t={t} />
      <CelebrationBurst trigger={celebration.trigger} tone={celebration.tone} />

      {/* Smooth update-ready toast with one-tap refresh */}
      <AnimatePresence>
        {updateReady && (
          <motion.div
            initial={{ opacity: 0, y: 42, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 460, damping: 26 }}
            className="fixed inset-x-0 bottom-24 sm:bottom-28 z-[75] flex justify-center px-4 pointer-events-none"
            role="status"
            aria-live="polite"
          >
            <div className="pointer-events-auto glass-neu rounded-2xl px-4 py-3 flex items-center gap-3 shadow-xl border border-white/70 max-w-md">
              <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 shrink-0">
                <RefreshCw className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800">
                  {t.updateAvailableTitle}
                </div>
                <div className="text-[11px] text-slate-500 leading-snug">
                  {t.updateAvailableDesc}
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={applyAppUpdate}
                className="neu-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0"
              >
                {t.refreshNowBtn}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 520, damping: 17, mass: 0.7 }}
            className="fixed inset-x-0 bottom-6 z-[70] flex justify-center pointer-events-none px-4"
          >
            <div className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg">
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
