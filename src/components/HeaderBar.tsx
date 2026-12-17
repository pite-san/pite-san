import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Bell, Check, Eye, EyeOff, Moon, Save, Settings, Sun } from 'lucide-react';
import { ColorMode } from '../types/finance';
import { Translations } from '../i18n/translations';
import { playClick } from '../utils/sounds';

interface HeaderBarProps {
  onSave: () => void;
  colorMode: ColorMode;
  onToggleColorMode: () => void;
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  notificationCount: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  onOpenCloudSync: () => void;
  t: Translations;
}

export function HeaderBar({
  onSave,
  colorMode,
  onToggleColorMode,
  privacyMode,
  onTogglePrivacy,
  notificationCount,
  onOpenNotifications,
  onOpenSettings,
  syncStatus,
  onOpenCloudSync,
  t,
}: HeaderBarProps) {
  const [justSaved, setJustSaved] = useState(false);
  const savedTimerRef = useRef<number | null>(null);
  const logoControls = useAnimationControls();
  const isDark = colorMode === 'dark';

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const handleSaveClick = () => {
    onSave();
    setJustSaved(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setJustSaved(false), 1600);
  };

  const handleLogoWiggle = () => {
    playClick();
    void logoControls.start({
      y: [0, -7, 0, -3, 0],
      rotate: [0, -9, 8, -5, 0],
      scale: [1, 1.07, 1.02, 1.04, 1],
      transition: { duration: 0.62, ease: 'easeInOut' },
    });
  };

  const syncDotClass =
    syncStatus === 'synced'
      ? 'bg-emerald-500'
      : syncStatus === 'syncing'
      ? 'bg-sky-500'
      : syncStatus === 'offline'
      ? 'bg-amber-500'
      : 'bg-slate-400';

  const syncLabel =
    syncStatus === 'synced'
      ? t.cloudSynced
      : syncStatus === 'syncing'
      ? t.cloudSyncing
      : syncStatus === 'offline'
      ? t.cloudOffline
      : t.cloudLocalOnly;

  return (
    <header className="relative z-30 flex items-center justify-between gap-3 mb-6 sm:mb-8">
      {/* Brand Lockup */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <motion.button
          type="button"
          aria-label={t.appName}
          onClick={handleLogoWiggle}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92 }}
          animate={logoControls}
          className="neu-icon-well w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden cursor-pointer"
        >
          <img
            src="/icon.svg"
            alt={t.appName}
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
            draggable={false}
          />
        </motion.button>
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-800 truncate">
            {t.appName}
          </h1>
          <motion.button
            type="button"
            onClick={onOpenCloudSync}
            title={`${syncLabel}`}
            aria-label={syncLabel}
            whileTap={{ scale: 0.8 }}
            className="relative w-4 h-4 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className={`w-2 h-2 rounded-full ${syncDotClass}`} />
            {syncStatus === 'syncing' && (
              <span
                className={`absolute inset-0 rounded-full ${syncDotClass} opacity-40 animate-ping`}
              />
            )}
          </motion.button>
        </div>
      </div>

      {/* Minimal Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 520, damping: 20 }}
          type="button"
          onClick={handleSaveClick}
          title={justSaved ? t.savedToast : t.saveAction}
          aria-label={t.saveAction}
          className={`neu-btn relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center cursor-pointer ${
            justSaved ? 'text-emerald-600' : 'text-slate-700'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={justSaved ? 'saved' : 'save'}
              initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0, rotate: 20 }}
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
              className="flex items-center justify-center"
            >
              {justSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 520, damping: 20 }}
          type="button"
          onClick={onTogglePrivacy}
          title={privacyMode ? t.privacyModeShow : t.privacyModeHide}
          aria-label={privacyMode ? t.privacyModeShow : t.privacyModeHide}
          aria-pressed={privacyMode}
          className={`neu-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center cursor-pointer ${
            privacyMode ? 'text-amber-600' : 'text-slate-700'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={privacyMode ? 'hidden' : 'visible'}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: 'spring', stiffness: 480, damping: 20 }}
              className="flex items-center justify-center"
            >
              {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.88, rotate: isDark ? -14 : 14 }}
          transition={{ type: 'spring', stiffness: 520, damping: 18 }}
          type="button"
          onClick={onToggleColorMode}
          title={isDark ? t.switchToLight : t.switchToDark}
          aria-label={isDark ? t.switchToLight : t.switchToDark}
          className={`neu-btn w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center cursor-pointer ${
            isDark ? 'text-amber-300' : 'text-slate-700'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? 'dark' : 'light'}
              initial={{ opacity: 0, rotate: -70, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 70, scale: 0.5 }}
              transition={{ type: 'spring', stiffness: 480, damping: 20 }}
              className="flex items-center justify-center"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.9 }}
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

        <motion.button
          whileHover={{ scale: 1.06, rotate: 18 }}
          whileTap={{ scale: 0.9 }}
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
