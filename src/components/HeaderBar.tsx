import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Check,
  ChevronDown,
  Cloud,
  CloudOff,
  Download,
  Loader2,
  Moon,
  Save,
  Settings,
  Sun,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CurrencyCode, Language, ThemeId } from '../types/finance';
import { CURRENCIES, CURRENCY_LIST } from '../utils/currency';
import { Translations } from '../i18n/translations';

interface HeaderBarProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  onSave: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  theme: ThemeId;
  onToggleTheme: () => void;
  profileName: string;
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  onOpenCloudSync: () => void;
  t: Translations;
}

export function HeaderBar({
  lang,
  onChangeLang,
  currency,
  onChangeCurrency,
  canInstallPWA,
  onInstallPWA,
  onSave,
  soundEnabled,
  onToggleSound,
  theme,
  onToggleTheme,
  profileName,
  notificationCount,
  onOpenNotifications,
  onOpenSettings,
  syncStatus,
  onOpenCloudSync,
  t,
}: HeaderBarProps) {
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const savedTimerRef = useRef<number | null>(null);
  const isDarkTheme = theme === 'obsidian';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const activeCurrencyMeta = CURRENCIES[currency];

  const handleSaveClick = () => {
    onSave();
    setJustSaved(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setJustSaved(false), 1600);
  };

  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
      {/* Brand Lockup */}
      <div className="flex items-center gap-3.5">
        <motion.div
          whileHover={{ rotate: [-2, 3, 0], scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 360, damping: 20 }}
          className="neu-icon-well w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
        >
          <img
            src="/icon.svg"
            alt={t.appName}
            className="w-10 h-10 object-contain"
            draggable={false}
          />
        </motion.div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-800">
              {t.appName}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/60 border border-white/80 text-slate-500">
              {t.installedBadge}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">{t.appSubtitle}</p>
          <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/60 border border-white/80 text-slate-600 max-w-[220px]">
            <User className="w-3 h-3 shrink-0" />
            <span className="truncate">{profileName || t.guestLabel}</span>
          </div>
        </div>
      </div>

      {/* Controls: PWA Install, Language Toggle, Currency Selector, Save, Settings */}
      <div className="flex flex-wrap items-center gap-2.5 ml-auto">
        {canInstallPWA && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onInstallPWA}
            className="neu-btn-primary px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.installApp}</span>
          </motion.button>
        )}

        {/* Language Toggle (EN / MY) */}
        <div
          role="group"
          aria-label="Language toggle"
          className="neu-inset p-1 rounded-2xl flex items-center gap-1"
        >
          {(
            [
              { code: 'en', label: 'EN' },
              { code: 'my', label: 'မြန်မာ' },
            ] as const
          ).map((item) => {
            const active = lang === item.code;
            return (
              <motion.button
                key={item.code}
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                onClick={() => onChangeLang(item.code)}
                className={`relative px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  active ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-lang-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white/90 shadow-sm border border-white"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Global Currency Selector */}
        <div ref={dropdownRef} className="relative">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setCurrencyOpen((prev) => !prev)}
            className="neu-btn px-3.5 py-2 rounded-2xl flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <span>{activeCurrencyMeta.flag}</span>
            <span>{activeCurrencyMeta.code}</span>
            <span className="text-slate-400 font-medium">({activeCurrencyMeta.symbol})</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                currencyOpen ? 'rotate-180' : ''
              }`}
            />
          </motion.button>

          <AnimatePresence>
            {currencyOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="absolute right-0 mt-2 w-60 glass-neu-elevated rounded-2xl p-1.5 z-50"
              >
                {CURRENCY_LIST.map((code) => {
                  const meta = CURRENCIES[code];
                  const selected = code === currency;
                  return (
                    <motion.button
                      key={code}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={() => {
                        onChangeCurrency(code);
                        setCurrencyOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white/85 text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:bg-white/50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-base">{meta.flag}</span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                            <span>{meta.code}</span>
                            <span className="text-slate-400 font-normal">({meta.symbol})</span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {t.currencies[code]}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cloud Sync Pill */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onOpenCloudSync}
          title={t.cloudAuthTitle}
          className={`neu-btn h-9 sm:h-10 px-3 rounded-2xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
            syncStatus === 'synced'
              ? 'text-emerald-700'
              : syncStatus === 'syncing'
              ? 'text-sky-700'
              : syncStatus === 'offline'
              ? 'text-amber-700'
              : 'text-slate-600'
          }`}
        >
          {syncStatus === 'syncing' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : syncStatus === 'offline' ? (
            <CloudOff className="w-3.5 h-3.5" />
          ) : (
            <Cloud className="w-3.5 h-3.5" />
          )}
          <span className="hidden md:inline">
            {syncStatus === 'synced'
              ? t.cloudSynced
              : syncStatus === 'syncing'
              ? t.cloudSyncing
              : syncStatus === 'offline'
              ? t.cloudOffline
              : t.cloudLocalOnly}
          </span>
        </motion.button>

        {/* Light / Dark Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.9, rotate: isDarkTheme ? -12 : 12 }}
          transition={{ type: 'spring', stiffness: 520, damping: 18 }}
          type="button"
          onClick={onToggleTheme}
          title={isDarkTheme ? t.switchToLight : t.switchToDark}
          aria-label={isDarkTheme ? t.switchToLight : t.switchToDark}
          className={`neu-btn h-9 sm:h-10 px-3 rounded-2xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
            isDarkTheme ? 'text-amber-300' : 'text-slate-600'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDarkTheme ? 'dark' : 'light'}
              initial={{ opacity: 0, rotate: -70, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 70, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
              className="flex items-center"
            >
              {isDarkTheme ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.span>
          </AnimatePresence>
          <span className="hidden lg:inline">
            {isDarkTheme ? t.themeDark : t.themeLight}
          </span>
        </motion.button>

        {/* Sound Mute / Unmute */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? t.soundOn : t.soundMuted}
          aria-label={soundEnabled ? t.soundOn : t.soundMuted}
          className={`neu-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center cursor-pointer ${
            soundEnabled ? 'text-slate-700' : 'text-slate-400'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </motion.button>

        {/* Notification & Reminder Center Bell */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={onOpenNotifications}
          title={t.notificationsTitle}
          aria-label={t.notificationsTitle}
          className="relative neu-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          {notificationCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 20 }}
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs"
            >
              {notificationCount}
            </motion.span>
          )}
        </motion.button>

        {/* Save (flush pending changes to local + cloud) */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          type="button"
          title={t.saveAction}
          aria-label={t.saveAction}
          onClick={handleSaveClick}
          className={`neu-btn h-9 sm:h-10 px-3 rounded-2xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
            justSaved ? 'text-emerald-700' : 'text-slate-700'
          }`}
        >
          {justSaved ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
          <span className={justSaved ? '' : 'hidden sm:inline'}>
            {justSaved ? t.savedToast : t.saveAction}
          </span>
        </motion.button>

        {/* Settings Gear */}
        <motion.button
          whileHover={{ scale: 1.05, rotate: 18 }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: 'spring', stiffness: 480, damping: 20 }}
          type="button"
          onClick={onOpenSettings}
          title={t.settingsTitle}
          aria-label={t.settingsTitle}
          className="neu-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-slate-700 cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </motion.button>
      </div>
    </header>
  );
}
