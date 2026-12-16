import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { User, onAuthStateChanged } from 'firebase/auth';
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
  Search,
  SlidersHorizontal,
  Tags,
  Wallet,
} from 'lucide-react';
import {
  Account,
  AccountKind,
  CurrencyCode,
  Language,
  PartnerLedgerEntry,
  PaymentTransferDetails,
  SplitBill,
  Transaction,
  TransactionCategory,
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
  playPop,
  playSaveChime,
  setSoundEnabled as setAudioEngineEnabled,
} from './utils/soundEffects';
import { auth, isFirebaseConfigured } from './services/firebase';
import {
  pushWorkspaceToCloud,
  subscribeWorkspaceCloud,
} from './services/cloudSync';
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
import { NotificationCenterModal } from './components/modals/NotificationCenterModal';
import { DayByDayFeed } from './components/transactions/DayByDayFeed';
import {
  MonthlyCalendarView,
  formatMonthHeading,
} from './components/transactions/MonthlyCalendarView';
import { CategoryBreakdownCard } from './components/transactions/CategoryBreakdownCard';
import { SplitBillsView } from './components/split/SplitBillsView';
import { AnimatedNumber } from './components/ui/AnimatedNumber';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type MainTab = 'accounts' | 'transactions' | 'calendar' | 'split';
type FilterTab = 'all' | 'standard' | 'partner';

const STORAGE_ACCOUNTS_KEY = 'suu-buu:accounts:v1';
const STORAGE_TRANSACTIONS_KEY = 'suu-buu:transactions:v1';
const STORAGE_CATEGORIES_KEY = 'suu-buu:categories:v1';
const STORAGE_SPLIT_BILLS_KEY = 'suu-buu:split-bills:v1';
const STORAGE_PAYMENT_DETAILS_KEY = 'suu-buu:payment-details:v1';
const STORAGE_LANG_KEY = 'suu-buu:lang:v1';
const STORAGE_CURRENCY_KEY = 'suu-buu:currency:v1';
const STORAGE_SOUND_KEY = 'suu-buu:sound:v1';
const STORAGE_REMINDER_ENABLED_KEY = 'suu-buu:reminder-enabled:v1';
const STORAGE_REMINDER_TIME_KEY = 'suu-buu:reminder-time:v1';
const STORAGE_LAST_NOTIF_DATE_KEY = 'suu-buu:last-notif-date:v1';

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
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SOUND_KEY);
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
      return localStorage.getItem(STORAGE_REMINDER_TIME_KEY) || '20:00';
    } catch {
      return '20:00';
    }
  });

  // Firebase Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'offline'>('local');
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const isApplyingCloudRef = useRef(false);
  const cloudHydratedRef = useRef(false);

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
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

  // Split Bill & Voucher Modals
  const [splitModalOpen, setSplitModalOpen] = useState(false);
  const [editingSplitBill, setEditingSplitBill] = useState<SplitBill | null>(null);
  const [voucherBillId, setVoucherBillId] = useState<string | null>(null);
  const [voucherParticipantId, setVoucherParticipantId] = useState<string | null>(null);
  const [paymentSettingsOpen, setPaymentSettingsOpen] = useState(false);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PAYMENT_DETAILS_KEY, JSON.stringify(paymentDetails));
    } catch {
      // ignore
    }
  }, [paymentDetails]);

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      cloudHydratedRef.current = false;
      if (!nextUser) {
        setSyncStatus('local');
      } else {
        setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
      }
    });
  }, []);

  // Firestore Real-time Workspace Sync
  const latestLocalStateRef = useRef({
    accounts,
    transactions,
    categories,
    splitBills,
    lang,
    currency,
    soundEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
  });
  latestLocalStateRef.current = {
    accounts,
    transactions,
    categories,
    splitBills,
    lang,
    currency,
    soundEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
  };

  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeWorkspaceCloud(
      user.uid,
      (data, isEmpty) => {
        if (isEmpty && !cloudHydratedRef.current) {
          cloudHydratedRef.current = true;
          const snap = latestLocalStateRef.current;
          setSyncStatus('syncing');
          pushWorkspaceToCloud(user.uid, {
            accounts: snap.accounts,
            transactions: snap.transactions,
            categories: snap.categories,
            splitBills: snap.splitBills,
            preferences: {
              lang: snap.lang,
              currency: snap.currency,
              soundEnabled: snap.soundEnabled,
              dailyReminderEnabled: snap.dailyReminderEnabled,
              dailyReminderTime: snap.dailyReminderTime,
              paymentDetails: snap.paymentDetails,
            },
          })
            .then(() => setSyncStatus(navigator.onLine ? 'synced' : 'offline'))
            .catch(() => setSyncStatus('offline'));
          return;
        }

        cloudHydratedRef.current = true;
        isApplyingCloudRef.current = true;

        if (data.accounts && data.accounts.length > 0) setAccounts(data.accounts);
        if (data.transactions) setTransactions(data.transactions);
        if (data.categories && data.categories.length > 0) setCategories(data.categories);
        if (data.splitBills) setSplitBills(data.splitBills);
        if (data.preferences) {
          if (data.preferences.lang) setLang(data.preferences.lang);
          if (data.preferences.currency) setCurrency(data.preferences.currency);
          if (typeof data.preferences.soundEnabled === 'boolean') {
            setSoundEnabled(data.preferences.soundEnabled);
          }
          if (typeof data.preferences.dailyReminderEnabled === 'boolean') {
            setDailyReminderEnabled(data.preferences.dailyReminderEnabled);
          }
          if (data.preferences.dailyReminderTime) {
            setDailyReminderTime(data.preferences.dailyReminderTime);
          }
          if (data.preferences.paymentDetails) {
            setPaymentDetails(data.preferences.paymentDetails);
          }
        }

        queueMicrotask(() => {
          isApplyingCloudRef.current = false;
        });

        if (!navigator.onLine || (data.fromCache && data.hasPendingWrites)) {
          setSyncStatus('offline');
        } else if (data.hasPendingWrites) {
          setSyncStatus('syncing');
        } else {
          setSyncStatus('synced');
        }
      },
      () => {
        setSyncStatus('offline');
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Push local changes to Firestore whenever user is signed in
  useEffect(() => {
    if (!user || !cloudHydratedRef.current || isApplyingCloudRef.current) return;
    setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
    pushWorkspaceToCloud(user.uid, { accounts })
      .then(() => setSyncStatus(navigator.onLine ? 'synced' : 'offline'))
      .catch(() => setSyncStatus('offline'));
  }, [accounts, user]);

  useEffect(() => {
    if (!user || !cloudHydratedRef.current || isApplyingCloudRef.current) return;
    setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
    pushWorkspaceToCloud(user.uid, { transactions })
      .then(() => setSyncStatus(navigator.onLine ? 'synced' : 'offline'))
      .catch(() => setSyncStatus('offline'));
  }, [transactions, user]);

  useEffect(() => {
    if (!user || !cloudHydratedRef.current || isApplyingCloudRef.current) return;
    pushWorkspaceToCloud(user.uid, { categories }).catch(() => undefined);
  }, [categories, user]);

  useEffect(() => {
    if (!user || !cloudHydratedRef.current || isApplyingCloudRef.current) return;
    setSyncStatus(navigator.onLine ? 'syncing' : 'offline');
    pushWorkspaceToCloud(user.uid, { splitBills })
      .then(() => setSyncStatus(navigator.onLine ? 'synced' : 'offline'))
      .catch(() => setSyncStatus('offline'));
  }, [splitBills, user]);

  useEffect(() => {
    if (!user || !cloudHydratedRef.current || isApplyingCloudRef.current) return;
    pushWorkspaceToCloud(user.uid, {
      preferences: {
        lang,
        currency,
        soundEnabled,
        dailyReminderEnabled,
        dailyReminderTime,
        paymentDetails,
      },
    }).catch(() => undefined);
  }, [
    lang,
    currency,
    soundEnabled,
    dailyReminderEnabled,
    dailyReminderTime,
    paymentDetails,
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

  const handleInstallPWA = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleResetDemo = () => {
    setAccounts(SEED_ACCOUNTS);
    setTransactions(SEED_TRANSACTIONS);
    setCategories(SEED_CATEGORIES);
    setSplitBills(SEED_SPLIT_BILLS);
    setPaymentDetails(DEFAULT_PAYMENT_DETAILS);
    setFilterTab('all');
    setSearchQuery('');
    setSelectedCalendarDate(null);
    setActiveMonth(new Date().toISOString().slice(0, 7));
  };

  // Financial summaries
  const summary = useMemo(() => {
    let liquidTotal = 0;
    let owedToYou = 0;
    let youOwe = 0;

    for (const acc of accounts) {
      const bal = getAccountBalanceInCurrency(acc, currency);
      if (acc.kind === 'partner') {
        if (bal > 0) owedToYou += bal;
        else if (bal < 0) youOwe += Math.abs(bal);
      } else {
        liquidTotal += bal;
      }
    }

    const netWorth = liquidTotal + owedToYou - youOwe;
    return { liquidTotal, owedToYou, youOwe, netWorth };
  }, [accounts, currency]);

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
      if (updatedTx.type === 'income') playCoinChime();
      else playSaveChime();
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
    if (newTx.type === 'income') playCoinChime();
    else playSaveChime();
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
    playCoinChime();
  };

  const openCreateAccountModal = (kind: AccountKind) => {
    setEditingAccount(null);
    setFormInitialKind(kind);
    setFormOpen(true);
  };

  const openNewTransactionModal = (date?: string) => {
    setEditingTransaction(null);
    setTxDefaultDate(date ?? null);
    setTxModalOpen(true);
  };

  return (
    <div className="suu-ambient-bg min-h-dvh text-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 pb-20">
        <HeaderBar
          lang={lang}
          onChangeLang={(next) => {
            playClick();
            setLang(next);
          }}
          currency={currency}
          onChangeCurrency={(next) => {
            playClick();
            setCurrency(next);
          }}
          canInstallPWA={Boolean(deferredPrompt)}
          onInstallPWA={handleInstallPWA}
          onResetDemo={() => {
            playPop();
            handleResetDemo();
          }}
          soundEnabled={soundEnabled}
          onToggleSound={() => {
            const next = !soundEnabled;
            setAudioEngineEnabled(next);
            setSoundEnabled(next);
            if (next) playClick();
          }}
          notificationCount={activeNotificationCount}
          onOpenNotifications={() => {
            playClick();
            setNotifModalOpen(true);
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
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    playClick();
                    setMainTab(item.key);
                  }}
                  className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    active ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="main-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white/95 shadow-xs border border-white"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              <SummaryHero
                currency={currency}
                liquidTotal={summary.liquidTotal}
                owedToYou={summary.owedToYou}
                youOwe={summary.youOwe}
                netWorth={summary.netWorth}
                t={t}
              />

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
                        <button
                          key={tab.key}
                          type="button"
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
                        </button>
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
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

                  <div className="flex items-center gap-2">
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
                    <div className="text-lg sm:text-xl font-bold text-emerald-700">
                      <AnimatedNumber value={monthlySummary.income} currency={currency} />
                    </div>
                  </div>

                  <div className="neu-inset rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                      <ArrowUpRight className="w-4 h-4 text-rose-600" />
                      <span>{t.monthlyExpense}</span>
                    </div>
                    <div className="text-lg sm:text-xl font-bold text-rose-700">
                      <AnimatedNumber value={monthlySummary.expense} currency={currency} />
                    </div>
                  </div>

                  <div className="neu-inset rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                      <SlidersHorizontal className="w-4 h-4 text-sky-600" />
                      <span>{t.monthlyNet}</span>
                    </div>
                    <div
                      className={`text-lg sm:text-xl font-bold ${
                        monthlySummary.net >= 0 ? 'text-slate-800' : 'text-rose-700'
                      }`}
                    >
                      <AnimatedNumber
                        value={monthlySummary.net}
                        currency={currency}
                        showPlus
                      />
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-7 space-y-6">
                <MonthlyCalendarView
                  monthKey={activeMonth}
                  onChangeMonth={setActiveMonth}
                  selectedDate={selectedCalendarDate}
                  onSelectDate={setSelectedCalendarDate}
                  transactions={transactions}
                  currency={currency}
                  lang={lang}
                  t={t}
                  onAddOnDay={(date) => openNewTransactionModal(date)}
                />

                <CategoryBreakdownCard
                  transactions={monthTransactions}
                  categories={categories}
                  currency={currency}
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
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
        }}
        editingTransaction={editingTransaction}
        defaultDate={txDefaultDate}
        accounts={accounts}
        categories={categories}
        currency={currency}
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
    </div>
  );
}

export default App;
