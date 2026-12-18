import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Keyboard, Mic, MicOff } from 'lucide-react';
import { Language } from '../types/finance';
import { Translations } from '../i18n/translations';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { GlassModal } from './ui/GlassModal';

interface VoiceCaptureSheetProps {
  isOpen: boolean;
  onClose: () => void;
  autoStart?: boolean;
  lang: Language;
  t: Translations;
  onTranscript: (text: string) => void;
  onManual: () => void;
  onError?: (errorCode: string) => void;
}

export function VoiceCaptureSheet({
  isOpen,
  onClose,
  autoStart = false,
  lang,
  t,
  onTranscript,
  onManual,
  onError,
}: VoiceCaptureSheetProps) {
  const autoStartedRef = useRef(false);
  const voice = useVoiceCapture({
    lang,
    onFinal: (text) => {
      onTranscript(text);
    },
    onError,
  });
  const { start, stop, cancel, isListening, interimText, error, supported } = voice;

  useEffect(() => {
    if (!isOpen) {
      autoStartedRef.current = false;
      cancel();
      return;
    }
    if (autoStart && !autoStartedRef.current && supported) {
      autoStartedRef.current = true;
      const timer = window.setTimeout(() => {
        start();
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, autoStart, supported, start, cancel]);

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.voiceSheetTitle}
      subtitle={t.voiceSheetSubtitle}
      maxWidthClass="max-w-sm"
    >
      <div className="flex flex-col items-center text-center gap-5 py-3">
        <div className="relative flex items-center justify-center w-32 h-32">
          <AnimatePresence>
            {isListening && (
              <>
                <motion.span
                  key="sheet-glow"
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: [0.55, 0.25, 0.55], scale: [1, 1.3, 1] }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-sky-400/40 blur-2xl"
                />
                <motion.span
                  key="sheet-ring-1"
                  aria-hidden="true"
                  initial={{ opacity: 0.8, scale: 1 }}
                  animate={{ opacity: [0.75, 0], scale: [1, 1.65] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-2 rounded-full border-2 border-sky-300/80"
                />
                <motion.span
                  key="sheet-ring-2"
                  aria-hidden="true"
                  initial={{ opacity: 0.6, scale: 1 }}
                  animate={{ opacity: [0.6, 0], scale: [1, 1.95] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.25 }}
                  className="pointer-events-none absolute inset-2 rounded-full border border-rose-300/70"
                />
              </>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            onClick={() => {
              if (!supported) return;
              if (isListening) stop();
              else start();
            }}
            disabled={!supported}
            aria-label={isListening ? t.voiceSheetStopAndLog : t.voiceSheetTapToSpeak}
            className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isListening
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-400/30 ring-2 ring-rose-200/80'
                : 'neu-btn-primary'
            }`}
          >
            {supported ? <Mic className="w-8 h-8" strokeWidth={2.2} /> : <MicOff className="w-8 h-8" />}
          </motion.button>
        </div>

        <div className="space-y-1 min-h-[52px] flex flex-col justify-center">
          {!supported ? (
            <p className="text-xs font-medium text-slate-500">{t.voiceSheetUnsupported}</p>
          ) : isListening ? (
            <>
              <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-rose-600">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span>{t.voiceSheetListening}</span>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {interimText || t.voiceSheetIdleHint}
              </p>
            </>
          ) : (
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              {error ? t.voiceSheetUnsupported : t.voiceSheetIdleHint}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {isListening && (
            <button
              type="button"
              onClick={stop}
              className="neu-btn-primary px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer"
            >
              {t.voiceSheetStopAndLog}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              cancel();
              onManual();
            }}
            className="neu-btn px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 flex items-center gap-1.5 cursor-pointer"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{t.voiceSheetTypeInstead}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 leading-snug max-w-[240px]">
          {t.voiceHoldHint}
        </p>
      </div>
    </GlassModal>
  );
}
