import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, Plus } from 'lucide-react';
import { Language } from '../types/finance';
import { Translations } from '../i18n/translations';
import { useVoiceCapture } from '../hooks/useVoiceCapture';
import { triggerHaptic } from '../utils/haptics';
import { playPop, playSoftPop } from '../utils/soundEffects';

interface PushToTalkFabProps {
  lang: Language;
  t: Translations;
  onTap: () => void;
  onVoiceFinal: (text: string) => void;
  onVoiceError?: (errorCode: string) => void;
}

const HOLD_MS = 350;

export function PushToTalkFab({
  lang,
  t,
  onTap,
  onVoiceFinal,
  onVoiceError,
}: PushToTalkFabProps) {
  const holdTimerRef = useRef<number | null>(null);
  const holdingRef = useRef(false);
  const activatedRef = useRef(false);

  const voice = useVoiceCapture({
    lang,
    onFinal: onVoiceFinal,
    onError: onVoiceError,
  });

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const beginHold = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    holdingRef.current = true;
    activatedRef.current = false;
    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      if (!holdingRef.current || !voice.supported) return;
      activatedRef.current = true;
      triggerHaptic(true);
      playSoftPop();
      const started = voice.start();
      if (!started) activatedRef.current = false;
    }, HOLD_MS);
  };

  const endHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    clearHoldTimer();
    if (activatedRef.current) {
      activatedRef.current = false;
      voice.stop();
      return;
    }
    playPop();
    onTap();
  };

  const cancelHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    clearHoldTimer();
    if (activatedRef.current) {
      activatedRef.current = false;
      voice.stop();
    }
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-50 flex items-center justify-center">
      <AnimatePresence>
        {voice.isListening && (
          <>
            <motion.span
              key="fab-glow"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0.55, 0.25, 0.55], scale: [1, 1.35, 1] }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -inset-5 rounded-full bg-sky-400/45 blur-2xl"
            />
            <motion.span
              key="fab-ring-1"
              aria-hidden="true"
              initial={{ opacity: 0.8, scale: 1 }}
              animate={{ opacity: [0.75, 0], scale: [1, 1.75] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-sky-300/80"
            />
            <motion.span
              key="fab-ring-2"
              aria-hidden="true"
              initial={{ opacity: 0.6, scale: 1 }}
              animate={{ opacity: [0.6, 0], scale: [1, 2.15] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.25 }}
              className="pointer-events-none absolute inset-0 rounded-full border border-rose-300/70"
            />
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {voice.isListening && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 520, damping: 24 }}
            className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/85 px-3 py-1 text-[10px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-sm"
            aria-live="polite"
          >
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              {voice.interimText ? voice.interimText : t.voiceSheetListening}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ opacity: 0, scale: 0.5, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
        type="button"
        onPointerDown={beginHold}
        onPointerUp={endHold}
        onPointerCancel={cancelHold}
        onPointerLeave={cancelHold}
        onContextMenu={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        onClick={(event) => {
          event.preventDefault();
          // Keyboard activation (Enter/Space) has detail === 0; pointer taps
          // are already handled on pointerup.
          if (event.detail === 0) {
            playPop();
            onTap();
          }
        }}
        aria-label={t.quickAdd}
        title={`${t.quickAdd} · ${t.voiceHoldHint}`}
        className={`suu-fab relative touch-none select-none [-webkit-touch-callout:none] w-14 h-14 sm:w-16 sm:h-16 rounded-full neu-btn-primary flex items-center justify-center cursor-pointer transition-shadow ${
          voice.isListening ? 'ring-2 ring-sky-300/80 shadow-sky-400/40 shadow-lg' : ''
        }`}
      >
        {voice.isListening ? (
          <Mic className="w-6 h-6 sm:w-7 sm:h-7 relative z-10" strokeWidth={2.4} />
        ) : (
          <Plus className="w-6 h-6 sm:w-7 sm:h-7 relative z-10" strokeWidth={2.5} />
        )}
      </motion.button>
    </div>
  );
}
