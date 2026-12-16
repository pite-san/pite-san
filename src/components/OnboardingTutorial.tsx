import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  Cloud,
  Receipt,
  Wallet,
  X,
} from 'lucide-react';
import { Translations } from '../i18n/translations';

interface OnboardingTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
}

const STEP_ICONS = [Wallet, CalendarDays, Receipt, Cloud];

export function OnboardingTutorial({ isOpen, onClose, t }: OnboardingTutorialProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (isOpen) setStep(0);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const steps = [
    { title: t.tutorialStep1Title, desc: t.tutorialStep1Desc },
    { title: t.tutorialStep2Title, desc: t.tutorialStep2Desc },
    { title: t.tutorialStep3Title, desc: t.tutorialStep3Desc },
    { title: t.tutorialStep4Title, desc: t.tutorialStep4Desc },
  ];
  const current = steps[step];
  const Icon = STEP_ICONS[step];
  const isLast = step === steps.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t.tutorialWelcomeTitle}
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.85 }}
            className="relative z-10 w-full max-w-md glass-neu-elevated rounded-3xl p-5 sm:p-6 overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t.tutorialSkip}
              className="absolute top-4 right-4 neu-btn w-8 h-8 rounded-full flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-5 pr-10">
              <img
                src="/icon.svg"
                alt={t.appName}
                className="w-8 h-8 object-contain"
                draggable={false}
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
                  {t.tutorialWelcomeTitle}
                </div>
                <div className="text-[11px] text-slate-500">
                  {step + 1} / {steps.length}
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22 }}
                className="min-h-[190px]"
              >
                <div className="neu-icon-well w-16 h-16 rounded-2xl flex items-center justify-center text-sky-600 mb-4">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                  {current.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">
                  {current.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-center gap-2 my-5">
              {steps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Step ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === step ? 'w-6 bg-sky-500' : 'w-2 bg-slate-300/70'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="neu-btn px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer"
              >
                {t.tutorialSkip}
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  if (isLast) onClose();
                  else setStep((prev) => prev + 1);
                }}
                className="neu-btn-primary px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {isLast ? t.tutorialGetStarted : t.tutorialNext}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
