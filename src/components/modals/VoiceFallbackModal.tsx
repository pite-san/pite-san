import { motion } from 'framer-motion';
import { Keyboard, Languages, MicOff } from 'lucide-react';
import { Language } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { GlassModal } from '../ui/GlassModal';

interface VoiceFallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  t: Translations;
  onSwitchToEnglish: () => void;
  onUseKeyboard: () => void;
}

/**
 * Friendly bilingual fallback when the browser rejects live `my-MM` speech
 * recognition or ends with an empty transcript. Gives two clear next steps:
 * switch the mic to English, or type Burmese with the phone keyboard's own
 * voice input in Smart Quick-Log.
 */
export function VoiceFallbackModal({
  isOpen,
  onClose,
  lang,
  t,
  onSwitchToEnglish,
  onUseKeyboard,
}: VoiceFallbackModalProps) {
  const burmeseLineHeight = lang === 'my' ? { lineHeight: 1.9 } : undefined;

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.voiceMyanmarUnsupportedTitle}
      maxWidthClass="max-w-sm"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl neu-inset p-3.5">
          <span className="neu-icon-well w-10 h-10 rounded-2xl flex items-center justify-center text-sky-600 shrink-0">
            <MicOff className="w-4 h-4" />
          </span>
          <p
            className="text-xs sm:text-[13px] text-slate-600 leading-relaxed"
            style={burmeseLineHeight}
          >
            {t.voiceMyanmarUnsupportedDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            onClick={onSwitchToEnglish}
            className="w-full neu-btn-primary px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            <span style={burmeseLineHeight}>{t.voiceSwitchToEnglish}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            onClick={onUseKeyboard}
            className="w-full neu-btn px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Keyboard className="w-4 h-4" />
            <span style={burmeseLineHeight}>{t.voiceUseKeyboard}</span>
          </motion.button>
        </div>

        <p
          className="text-[11px] text-slate-400 text-center leading-relaxed"
          style={burmeseLineHeight}
        >
          {t.voiceKeyboardHint}
        </p>
      </div>
    </GlassModal>
  );
}
