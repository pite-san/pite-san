import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  Cloud,
  CloudOff,
  Coins,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  HardDriveDownload,
  HeartPulse,
  KeyRound,
  Languages,
  Loader2,
  Mail,
  Mic,
  Moon,
  Palette,
  Phone,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ColorMode, CurrencyCode, Language, ThemeId, UserProfile } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, CURRENCY_LIST } from '../../utils/currency';
import { GlassModal } from '../ui/GlassModal';
import type { BackupFile } from '../../schemas/finance';
import { parseBackupJson } from '../../utils/backup';

const MAX_BACKUP_FILE_BYTES = 10 * 1024 * 1024;

export interface DeleteAccountResult {
  ok: boolean;
  needsPassword?: boolean;
  error?: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
  user: User | null;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  hapticEnabled: boolean;
  onToggleHaptic: () => void;
  seasonalEffectsEnabled: boolean;
  onToggleSeasonalEffects: () => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
  colorMode: ColorMode;
  onChangeColorMode: (mode: ColorMode) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  onOpenCloudSync: () => void;
  onDownloadBackup: () => void;
  onRestoreBackup: (backup: BackupFile) => Promise<boolean> | boolean;
  lastBackupDate: string | null;
  onFactoryReset: () => void;
  onDeleteAccount: (password?: string) => Promise<DeleteAccountResult>;
  onOpenTutorial: () => void;
  geminiApiKey: string;
  onChangeGeminiApiKey: (key: string) => void;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  onToggleDailyReminder: (enabled: boolean) => void;
  onChangeDailyReminderTime: (time: string) => void;
}

type PermissionValue = 'granted' | 'denied' | 'prompt' | 'unknown' | 'unsupported';

function normalizePermissionState(state: PermissionState): PermissionValue {
  if (state === 'granted' || state === 'denied') return state;
  return 'prompt';
}

function readNotificationPermission(): PermissionValue {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  const permission = Notification.permission;
  if (permission === 'granted' || permission === 'denied') return permission;
  return 'prompt';
}

const BACKUP_DISMISS_KEY = 'suu-buu:backup-reminder-dismissed:v1';
const DAY_MS = 86_400_000;

const THEME_OPTIONS: {
  id: ThemeId;
  swatches: string[];
  key: 'themeAlabaster' | 'themeObsidian' | 'themeKyatGold' | 'themeMintFrost';
  descKey: 'themeAlabasterDesc' | 'themeObsidianDesc' | 'themeKyatGoldDesc' | 'themeMintFrostDesc';
}[] = [
  {
    id: 'alabaster',
    swatches: ['#eef2f2', '#6d8f7d', '#1e293b'],
    key: 'themeAlabaster',
    descKey: 'themeAlabasterDesc',
  },
  {
    id: 'obsidian',
    swatches: ['#141821', '#516be0', '#e6ebf5'],
    key: 'themeObsidian',
    descKey: 'themeObsidianDesc',
  },
  {
    id: 'gold',
    swatches: ['#faf6ee', '#c79a3a', '#588b9b'],
    key: 'themeKyatGold',
    descKey: 'themeKyatGoldDesc',
  },
  {
    id: 'mint',
    swatches: ['#eef7f4', '#10b981', '#0f766e'],
    key: 'themeMintFrost',
    descKey: 'themeMintFrostDesc',
  },
];

export function SettingsModal({
  isOpen,
  onClose,
  t,
  user,
  profile,
  onSaveProfile,
  soundEnabled,
  onToggleSound,
  hapticEnabled,
  onToggleHaptic,
  seasonalEffectsEnabled,
  onToggleSeasonalEffects,
  theme,
  onChangeTheme,
  colorMode,
  onChangeColorMode,
  lang,
  onChangeLang,
  currency,
  onChangeCurrency,
  syncStatus,
  onOpenCloudSync,
  onDownloadBackup,
  onRestoreBackup,
  lastBackupDate,
  onFactoryReset,
  onDeleteAccount,
  onOpenTutorial,
  geminiApiKey,
  onChangeGeminiApiKey,
  dailyReminderEnabled,
  dailyReminderTime,
  onToggleDailyReminder,
  onChangeDailyReminderTime,
}: SettingsModalProps) {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [profileJustSaved, setProfileJustSaved] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [micPermission, setMicPermission] = useState<PermissionValue>('unknown');
  const [notifPermission, setNotifPermission] = useState<PermissionValue>(() =>
    readNotificationPermission()
  );
  const [micBusy, setMicBusy] = useState(false);
  const [notifBusy, setNotifBusy] = useState(false);

  const [resetStage, setResetStage] = useState<0 | 1 | 2>(0);
  const [deleteStage, setDeleteStage] = useState<0 | 1 | 2>(0);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [backupDismissedAt, setBackupDismissedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(BACKUP_DISMISS_KEY);
    } catch {
      return null;
    }
  });
  const [backupBannerHidden, setBackupBannerHidden] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupFile | null>(null);
  const [importError, setImportError] = useState('');
  const [importBusy, setImportBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setUsername(profile.username || user?.displayName || '');
    setPhone(profile.phone || user?.phoneNumber || '');
    setEmail(profile.email || user?.email || '');
    setProfileJustSaved(false);
    setResetStage(0);
    setDeleteStage(0);
    setDeletePassword('');
    setNeedsPassword(false);
    setDeleteError('');
    setPendingBackup(null);
    setImportError('');
    setImportBusy(false);
  }, [isOpen, profile, user]);

  // Live permission state while Settings is open
  useEffect(() => {
    if (!isOpen) return;
    setMicBusy(false);
    setNotifBusy(false);
    setNotifPermission(readNotificationPermission());

    let cancelled = false;
    let micStatus: PermissionStatus | null = null;
    const syncMicPermission = async () => {
      try {
        if (
          typeof navigator === 'undefined' ||
          !navigator.permissions ||
          typeof navigator.permissions.query !== 'function'
        ) {
          if (!cancelled) setMicPermission('unknown');
          return;
        }
        micStatus = await navigator.permissions.query({
          name: 'microphone' as PermissionName,
        });
        if (cancelled) return;
        setMicPermission(normalizePermissionState(micStatus.state));
        micStatus.onchange = () => {
          if (micStatus) setMicPermission(normalizePermissionState(micStatus.state));
        };
      } catch {
        if (!cancelled) setMicPermission('unknown');
      }
    };
    void syncMicPermission();

    const refreshNotif = () => setNotifPermission(readNotificationPermission());
    window.addEventListener('focus', refreshNotif);
    document.addEventListener('visibilitychange', refreshNotif);
    return () => {
      cancelled = true;
      if (micStatus) micStatus.onchange = null;
      window.removeEventListener('focus', refreshNotif);
      document.removeEventListener('visibilitychange', refreshNotif);
    };
  }, [isOpen]);

  const requestMicPermission = async () => {
    if (micBusy) return;
    setMicBusy(true);
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setMicPermission('denied');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicPermission('granted');
    } catch {
      setMicPermission('denied');
    } finally {
      setMicBusy(false);
    }
  };

  const requestNotifPermission = async (enableReminderAfter = false) => {
    if (notifBusy) return;
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    setNotifBusy(true);
    try {
      const result = await Notification.requestPermission();
      const next = result === 'granted' ? 'granted' : result === 'denied' ? 'denied' : 'prompt';
      setNotifPermission(next);
      if (next === 'granted' && enableReminderAfter && !dailyReminderEnabled) {
        onToggleDailyReminder(true);
      }
    } finally {
      setNotifBusy(false);
    }
  };

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      username: username.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
    setProfileJustSaved(true);
    window.setTimeout(() => setProfileJustSaved(false), 1800);
  };

  const handleDeleteConfirm = async () => {
    setDeleteError('');
    setDeleteBusy(true);
    try {
      const result = await onDeleteAccount(needsPassword ? deletePassword : undefined);
      if (result.ok) {
        setDeleteStage(0);
        setDeletePassword('');
        setNeedsPassword(false);
        onClose();
        return;
      }
      if (result.needsPassword) {
        setNeedsPassword(true);
        setDeleteStage(2);
        setDeleteError(result.error || t.deleteAccountReauthNote);
      } else {
        setDeleteError(result.error || t.imageShareError);
      }
    } finally {
      setDeleteBusy(false);
    }
  };

  const nowMs = Date.now();
  const lastBackupMs = lastBackupDate ? Date.parse(lastBackupDate) : NaN;
  const backupAgeDays = Number.isFinite(lastBackupMs) ? (nowMs - lastBackupMs) / DAY_MS : Infinity;
  const dismissedMs = backupDismissedAt ? Date.parse(backupDismissedAt) : NaN;
  const dismissedAgeDays = Number.isFinite(dismissedMs) ? (nowMs - dismissedMs) / DAY_MS : Infinity;
  const isBackupOverdue = !lastBackupDate || backupAgeDays >= 30;
  const backupDismissedRecently = dismissedAgeDays < 30;
  const showBackupReminder = isBackupOverdue && !backupDismissedRecently && !backupBannerHidden;
  const formattedLastBackup =
    lastBackupDate && Number.isFinite(lastBackupMs)
      ? new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(new Date(lastBackupMs))
      : null;

  const dismissBackupReminder = () => {
    const nowIso = new Date().toISOString();
    setBackupDismissedAt(nowIso);
    setBackupBannerHidden(true);
    try {
      localStorage.setItem(BACKUP_DISMISS_KEY, nowIso);
    } catch {
      // ignore
    }
  };

  const handleBackupFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPendingBackup(null);
    setImportError('');
    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setImportError(t.importBackupTooLarge);
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      if (!parsed.ok) {
        setImportError(`${t.importBackupInvalid} ${parsed.error}`);
        return;
      }
      setPendingBackup(parsed.backup);
    } catch {
      setImportError(t.importBackupInvalid);
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingBackup || importBusy) return;
    setImportBusy(true);
    setImportError('');
    try {
      const restored = await onRestoreBackup(pendingBackup);
      if (restored) {
        setPendingBackup(null);
      } else {
        setImportError(t.importBackupFailed);
      }
    } catch {
      setImportError(t.importBackupFailed);
    } finally {
      setImportBusy(false);
    }
  };

  const micStatusLabel =
    micPermission === 'granted'
      ? t.micPermissionGranted
      : micPermission === 'denied'
        ? t.micPermissionDenied
        : micPermission === 'prompt'
          ? t.micPermissionPrompt
          : t.micPermissionUnknown;

  const notifStatusLabel =
    notifPermission === 'granted'
      ? t.notifPermissionGranted
      : notifPermission === 'denied'
        ? t.notifPermissionDenied
        : notifPermission === 'unsupported'
          ? t.notifPermissionUnsupported
          : t.notifPermissionPrompt;

  const toggleBase =
    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0';
  const toggleKnob =
    'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform';

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.settingsTitle}
      subtitle={t.settingsSubtitle}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Backup reminder nudge (shown when overdue & not recently dismissed) */}
        {showBackupReminder && (
          <div className="rounded-2xl bg-amber-50/80 border border-amber-200/70 p-3.5 flex items-start gap-3">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
              <HardDriveDownload className="w-4 h-4" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-amber-800">{t.backupReminderTitle}</div>
              <p className="text-[11px] text-amber-700/90 leading-snug mt-0.5">
                {t.backupReminderDesc}
              </p>
              <p className="text-[11px] font-semibold text-amber-800 mt-1">
                {formattedLastBackup
                  ? `${t.backupReminderLast}: ${formattedLastBackup}`
                  : t.backupReminderNever}
                {lastBackupDate && isBackupOverdue ? ` · ${t.backupReminderOverdue}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                <button
                  type="button"
                  onClick={onDownloadBackup}
                  className="neu-btn-primary px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadOfflineData}</span>
                </button>
                <button
                  type="button"
                  onClick={dismissBackupReminder}
                  className="neu-btn px-3 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.backupReminderDismiss}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* User Profile */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              <UserIcon className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.profileSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.profileSectionSubtitle}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.usernameLabel}
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t.phoneNumberLabel}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phoneNumberPlaceholder}
                    className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.emailAddressLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailAddressPlaceholder}
                  className="w-full neu-inset rounded-2xl pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="submit"
                className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{t.saveProfileBtn}</span>
              </motion.button>
              {profileJustSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <Check className="w-3.5 h-3.5" />
                  {t.profileSavedToast}
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Sound, Haptics, Theme */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 shrink-0">
              <Palette className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-800">{t.preferencesSectionTitle}</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">{t.soundEffectsLabel}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {t.soundEffectsDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label={t.soundEffectsLabel}
                onClick={onToggleSound}
                className={`${toggleBase} ${soundEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${soundEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>

            <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  <HeartPulse className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">{t.hapticFeedbackLabel}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {t.hapticFeedbackDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hapticEnabled}
                aria-label={t.hapticFeedbackLabel}
                onClick={onToggleHaptic}
                className={`${toggleBase} ${hapticEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${hapticEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>

            <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3 sm:col-span-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-amber-600 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">{t.seasonalEffectsLabel}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">
                    {t.seasonalEffectsDesc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={seasonalEffectsEnabled}
                aria-label={t.seasonalEffectsLabel}
                onClick={onToggleSeasonalEffects}
                className={`${toggleBase} ${seasonalEffectsEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${seasonalEffectsEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>

          {/* Language & Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Languages className="w-4 h-4 text-sky-600" />
                <span>{t.languageLabel}</span>
              </div>
              <div className="neu-inset p-1 rounded-xl flex items-center gap-1">
                {(
                  [
                    { code: 'en', label: 'English' },
                    { code: 'my', label: 'မြန်မာ' },
                  ] as const
                ).map((item) => {
                  const active = lang === item.code;
                  return (
                    <motion.button
                      key={item.code}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onChangeLang(item.code)}
                      className={`flex-1 relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        active ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="settings-lang-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-white/90 shadow-sm border border-white"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="neu-inset rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Coins className="w-4 h-4 text-amber-600" />
                <span>{t.displayCurrencyLabel}</span>
              </div>
              <div className="relative">
                <select
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
                  aria-label={t.displayCurrencyLabel}
                  className="w-full neu-inset rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70 cursor-pointer appearance-none"
                >
                  {CURRENCY_LIST.map((code) => {
                    const meta = CURRENCIES[code];
                    return (
                      <option key={code} value={code}>
                        {meta.flag} {meta.code} ({meta.symbol}) · {t.currencies[code]}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {/* Color Mode (independent from Theme) */}
          <div>
            <div className="mb-2">
              <div className="text-xs font-bold text-slate-800">{t.colorModeLabel}</div>
              <div className="text-[11px] text-slate-500">{t.colorModeSubtitle}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'light' as const,
                    label: t.themeLight,
                    desc: t.colorModeLightDesc,
                    icon: Sun,
                  },
                  {
                    id: 'dark' as const,
                    label: t.themeDark,
                    desc: t.colorModeDarkDesc,
                    icon: Moon,
                  },
                ] as const
              ).map((opt) => {
                const active = colorMode === opt.id;
                const Icon = opt.icon;
                return (
                  <motion.button
                    key={opt.id}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    data-mode-option={opt.id}
                    onClick={() => onChangeColorMode(opt.id)}
                    className={`text-left rounded-2xl p-3.5 transition-colors cursor-pointer border ${
                      active
                        ? 'bg-white/85 border-sky-300/80 shadow-sm ring-2 ring-sky-300/40'
                        : 'neu-inset border-transparent hover:bg-white/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="neu-icon-well w-8 h-8 rounded-xl flex items-center justify-center text-slate-600">
                        <Icon className="w-4 h-4" />
                      </span>
                      {active && <Check className="w-4 h-4 text-sky-600" />}
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-2">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{opt.desc}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2">
              <div className="text-xs font-bold text-slate-800">{t.themeSectionTitle}</div>
              <div className="text-[11px] text-slate-500">{t.themeSectionSubtitle}</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <motion.button
                    key={opt.id}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    data-theme-option={opt.id}
                    onClick={() => onChangeTheme(opt.id)}
                    className={`text-left rounded-2xl p-3.5 transition-colors cursor-pointer border ${
                      active
                        ? 'bg-white/85 border-sky-300/80 shadow-sm ring-2 ring-sky-300/40'
                        : 'neu-inset border-transparent hover:bg-white/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {opt.swatches.map((c) => (
                          <span
                            key={c}
                            className="w-4 h-4 rounded-full border border-white/70 shadow-xs"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      {active && <Check className="w-4 h-4 text-sky-600" />}
                    </div>
                    <div className="text-xs font-bold text-slate-800 mt-2">{t[opt.key]}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {t[opt.descKey]}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Smart Voice & AI (Gemini API Key — device-local only) */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-sky-600 shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.smartAiSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.smartAiSectionSubtitle}</p>
            </div>
          </div>

          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                {t.geminiApiKeyLabel}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showGeminiKey ? 'text' : 'password'}
                    value={geminiApiKey}
                    onChange={(e) => onChangeGeminiApiKey(e.target.value)}
                    placeholder={t.geminiApiKeyPlaceholder}
                    autoComplete="off"
                    spellCheck={false}
                    aria-label={t.geminiApiKeyLabel}
                    className="w-full neu-inset rounded-xl pl-10 pr-10 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((prev) => !prev)}
                    aria-label={showGeminiKey ? 'Hide key' : 'Show key'}
                    title={showGeminiKey ? 'Hide key' : 'Show key'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showGeminiKey ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {geminiApiKey.trim() && (
                  <button
                    type="button"
                    onClick={() => onChangeGeminiApiKey('')}
                    className="neu-btn px-3 py-2.5 rounded-xl text-[11px] font-semibold text-rose-600 cursor-pointer shrink-0"
                  >
                    {t.geminiApiKeyClear}
                  </button>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-snug mt-2">{t.geminiApiKeyDesc}</p>
            </div>

            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[11px] font-semibold ${
                geminiApiKey.trim()
                  ? 'bg-emerald-50/80 border-emerald-200/70 text-emerald-700'
                  : 'bg-white/50 border-white/70 text-slate-500'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  geminiApiKey.trim() ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              <span>{geminiApiKey.trim() ? t.geminiAiEnabled : t.geminiOfflineMode}</span>
            </div>
          </div>
        </section>

        {/* Browser Permissions Center */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.permissionsSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.permissionsSectionSubtitle}</p>
            </div>
          </div>

          {/* Microphone */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  <Mic className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">{t.micAccessLabel}</div>
                  <div
                    className={`text-[11px] font-medium leading-snug ${
                      micPermission === 'granted'
                        ? 'text-emerald-600'
                        : micPermission === 'denied'
                          ? 'text-rose-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {micStatusLabel}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void requestMicPermission()}
                disabled={micBusy || micPermission === 'granted'}
                className={`px-3.5 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 shrink-0 ${
                  micPermission === 'granted'
                    ? 'neu-btn text-emerald-700 opacity-80 cursor-default'
                    : 'neu-btn-primary cursor-pointer'
                } disabled:opacity-60`}
              >
                {micBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : micPermission === 'granted' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
                <span>
                  {micBusy
                    ? t.requestingPermission
                    : micPermission === 'granted'
                      ? t.micGrantedBtn
                      : t.allowMicBtn}
                </span>
              </button>
            </div>
          </div>

          {/* Notifications + Daily Reminder */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-white/60 flex items-center justify-center text-slate-600 shrink-0">
                  {notifPermission === 'granted' ? (
                    <BellRing className="w-4 h-4" />
                  ) : (
                    <Bell className="w-4 h-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800">
                    {t.notificationsAccessLabel}
                  </div>
                  <div
                    className={`text-[11px] font-medium leading-snug ${
                      notifPermission === 'granted'
                        ? 'text-emerald-600'
                        : notifPermission === 'denied'
                          ? 'text-rose-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {notifStatusLabel}
                  </div>
                </div>
              </div>
              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void requestNotifPermission(false)}
                  disabled={notifBusy}
                  className="neu-btn-primary px-3.5 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {notifBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bell className="w-3.5 h-3.5" />
                  )}
                  <span>{notifBusy ? t.requestingPermission : t.enableNotificationsBtn}</span>
                </button>
              )}
            </div>

            {notifPermission !== 'granted' && (
              <div className="text-[11px] text-slate-500 leading-snug">
                {t.notifNeedsPermissionHint}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1 border-t border-white/60">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[11px] font-bold text-slate-700">{t.notificationsTitle}</span>
                <input
                  type="time"
                  value={dailyReminderTime}
                  onChange={(e) => onChangeDailyReminderTime(e.target.value)}
                  aria-label={t.notificationsTitle}
                  className="neu-inset rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                />
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={dailyReminderEnabled}
                aria-label={t.notificationsTitle}
                onClick={() => {
                  if (!dailyReminderEnabled && notifPermission !== 'granted') {
                    void requestNotifPermission(true);
                    return;
                  }
                  onToggleDailyReminder(!dailyReminderEnabled);
                }}
                className={`${toggleBase} ${dailyReminderEnabled ? 'bg-emerald-500' : 'bg-slate-300/70'}`}
              >
                <span
                  className={`${toggleKnob} ${dailyReminderEnabled ? 'translate-x-5' : 'translate-x-0.5'}`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* Cloud Sync & Account */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
              {syncStatus === 'offline' ? (
                <CloudOff className="w-4 h-4" />
              ) : (
                <Cloud className="w-4 h-4" />
              )}
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.cloudAccountSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">
                {user?.displayName || user?.email || t.guestLabel}
              </p>
            </div>
          </div>
          <div className="neu-inset rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {syncStatus === 'syncing' ? (
                <Loader2 className="w-4 h-4 text-sky-600 animate-spin shrink-0" />
              ) : (
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-500'
                      : syncStatus === 'offline'
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                  }`}
                />
              )}
              <div className="text-xs font-bold text-slate-800">
                {syncStatus === 'synced'
                  ? t.cloudSynced
                  : syncStatus === 'syncing'
                    ? t.cloudSyncing
                    : syncStatus === 'offline'
                      ? t.cloudOffline
                      : t.cloudLocalOnly}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => {
                onClose();
                onOpenCloudSync();
              }}
              className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Cloud className="w-4 h-4" />
              <span>{t.openCloudAccountBtn}</span>
            </motion.button>
          </div>
        </section>

        {/* Data & Account Management */}
        <section className="glass-neu rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-violet-600 shrink-0">
              <HardDriveDownload className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.dataSectionTitle}</h3>
              <p className="text-[11px] text-slate-500">{t.dataSectionSubtitle}</p>
            </div>
          </div>

          {/* Download Offline Data */}
          <div className="neu-inset rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">{t.downloadOfflineData}</div>
              <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                {t.downloadOfflineDataDesc}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onDownloadBackup}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-sky-600" />
              <span>{t.downloadOfflineData}</span>
            </motion.button>
          </div>

          {/* Import Offline Data */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-800">{t.importBackupBtn}</div>
                <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  {t.importBackupDesc}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => importInputRef.current?.click()}
                disabled={importBusy}
                className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{t.importBackupBtn}</span>
              </motion.button>
            </div>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleBackupFileChange}
            />
            {importError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-medium text-rose-700 break-words"
              >
                {importError}
              </div>
            )}
            {pendingBackup && (
              <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 p-3 space-y-2.5">
                <p className="text-[11px] font-semibold text-amber-800 leading-snug">
                  {t.importBackupConfirmDesc}
                </p>
                <p className="text-[11px] text-amber-700/90">
                  {t.importBackupSummary
                    .replace('{accounts}', String(pendingBackup.accounts.length))
                    .replace('{transactions}', String(pendingBackup.transactions.length))
                    .replace('{splits}', String(pendingBackup.splitBills.length))
                    .replace('{categories}', String(pendingBackup.categories.length))}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmImport}
                    disabled={importBusy}
                    className="neu-btn-primary px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {importBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{t.importBackupConfirmBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingBackup(null)}
                    disabled={importBusy}
                    className="neu-btn px-3 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 cursor-pointer disabled:opacity-60"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Re-open Tutorial */}
          <div className="neu-inset rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-800">{t.reopenTutorialBtn}</div>
                <div className="text-[11px] text-slate-500">{t.reopenTutorialDesc}</div>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOpenTutorial}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <span>{t.reopenTutorialBtn}</span>
            </motion.button>
          </div>

          {/* Factory Reset */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <RotateCcw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-800">{t.resetFactoryTitle}</div>
                  <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                    {t.resetFactoryDesc}
                  </div>
                </div>
              </div>
              {resetStage === 0 && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => setResetStage(1)}
                  className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-amber-700 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetFactoryBtn}</span>
                </motion.button>
              )}
            </div>
            {resetStage === 1 && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.resetFactoryStep1}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStage(0)}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStage(2)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500 text-white cursor-pointer"
                  >
                    {t.tutorialNext}
                  </button>
                </div>
              </div>
            )}
            {resetStage === 2 && (
              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t.resetFactoryStep2}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStage(0)}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFactoryReset();
                      setResetStage(0);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white cursor-pointer"
                  >
                    {t.resetFactoryConfirmBtn}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Delete Account */}
          <div className="neu-inset rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-800">{t.deleteAccountTitle}</div>
                  <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                    {t.deleteAccountDesc}
                  </div>
                </div>
              </div>
              {deleteStage === 0 && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => {
                    setDeleteStage(1);
                    setDeleteError('');
                    setNeedsPassword(false);
                  }}
                  className="neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-rose-600 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.deleteAccountBtn}</span>
                </motion.button>
              )}
            </div>

            {deleteStage >= 1 && (
              <div className="rounded-2xl bg-rose-50/80 border border-rose-200/70 p-3.5 space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-700">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div>{t.deleteAccountConfirmPrompt}</div>
                    <div className="font-normal text-rose-600 mt-1">
                      {needsPassword ? t.deleteAccountReauthNote : t.deleteAccountFinalWarning}
                    </div>
                  </div>
                </div>
                {needsPassword && (
                  <div>
                    <label className="block text-[11px] font-semibold text-rose-700 mb-1">
                      {t.deleteAccountPasswordLabel}
                    </label>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder={t.deleteAccountPasswordPlaceholder}
                      className="w-full neu-inset rounded-xl px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-300/70"
                    />
                  </div>
                )}
                {deleteError && (
                  <div className="text-[11px] font-medium text-rose-700">{deleteError}</div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={deleteBusy}
                    onClick={() => {
                      setDeleteStage(0);
                      setDeletePassword('');
                      setNeedsPassword(false);
                      setDeleteError('');
                    }}
                    className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={deleteBusy || (needsPassword && deletePassword.length === 0)}
                    onClick={() => void handleDeleteConfirm()}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteAccountConfirmBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Developer Info Footer Card */}
        <footer className="glass-neu rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="neu-icon-well w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/icon.svg"
                  alt={t.appName}
                  className="w-8 h-8 object-contain"
                  draggable={false}
                />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-700">{t.developerFooter}</div>
                <div className="text-[11px] text-slate-500">
                  {t.appName} · {t.versionLabel} 1.0.0
                </div>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
              v1.0.0
            </span>
          </div>
          <p
            className="text-[11px] text-slate-500 leading-relaxed whitespace-pre-line"
            style={lang === 'my' ? { lineHeight: 1.9 } : undefined}
          >
            {t.developerNote}
          </p>
        </footer>
      </div>
    </GlassModal>
  );
}
