import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { Translations, TRANSLATIONS } from '../i18n/translations';
import {
  BeforeInstallPromptEvent,
  isIOSSafari,
  isStandaloneMode,
} from '../utils/pwa';

const DISMISS_STORAGE_KEY = 'suu-buu:install-banner-dismissed:v1';

interface InstallAppBannerProps {
  promptEvent: BeforeInstallPromptEvent | null;
  onInstall: () => Promise<boolean | void> | boolean | void;
  t: Translations;
}

export function InstallAppBanner({ promptEvent, onInstall, t }: InstallAppBannerProps) {
  const [visible, setVisible] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (isStandaloneMode()) return;
    try {
      if (localStorage.getItem(DISMISS_STORAGE_KEY) === '1') return;
    } catch {
      // ignore storage errors
    }

    setIosSafari(isIOSSafari());
    const timer = window.setTimeout(() => setVisible(true), 850);
    return () => window.clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleInstallClick = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const result = await onInstall();
      if (result !== false) dismiss();
    } finally {
      setInstalling(false);
    }
  };

  const en = TRANSLATIONS.en;
  const my = TRANSLATIONS.my;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 26, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2 sm:w-[26rem] z-40"
        >
          <div className="glass-neu-elevated rounded-3xl p-4 sm:p-5 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-12 w-36 h-36 rounded-full bg-sky-300/25 blur-2xl" />
            <button
              type="button"
              onClick={dismiss}
              aria-label={t.installBannerDismiss}
              className="absolute right-3 top-3 w-8 h-8 rounded-full neu-btn flex items-center justify-center text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative z-10 flex items-start gap-3 pr-6">
              <span className="neu-icon-well w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/icon.svg"
                  alt={t.appName}
                  className="w-9 h-9 object-contain"
                  draggable={false}
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                  {t.installBannerTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {t.installBannerDesc}
                </p>
              </div>
            </div>

            {iosSafari ? (
              <div className="relative z-10 mt-3.5 rounded-2xl neu-inset p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-sky-100/80 text-sky-600 flex items-center justify-center">
                      1
                    </span>
                    <Share className="w-3.5 h-3.5 text-sky-600" />
                    <span>{en.installBannerIosStep1}</span>
                  </span>
                  <span className="text-slate-500">{my.installBannerIosStep1}</span>
                </div>
                <div className="h-px bg-slate-300/60" />
                <div className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center">
                      2
                    </span>
                    <PlusSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{en.installBannerIosStep2}</span>
                  </span>
                  <span className="text-slate-500">{my.installBannerIosStep2}</span>
                </div>
              </div>
            ) : promptEvent ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                type="button"
                disabled={installing}
                onClick={handleInstallClick}
                className="relative z-10 mt-3.5 w-full neu-btn-primary py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{t.installBannerButton}</span>
              </motion.button>
            ) : (
              <div className="relative z-10 mt-3.5 rounded-2xl neu-inset p-3 flex items-center gap-2.5 text-xs text-slate-600 leading-relaxed">
                <Smartphone className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{t.installBannerDesktopHint}</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
