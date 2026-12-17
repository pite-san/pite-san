import { useEffect } from 'react';
import {
  STORAGE_GEMINI_KEY,
  STORAGE_HAPTIC_KEY,
  STORAGE_PRIVACY_KEY,
  STORAGE_REMINDER_ENABLED_KEY,
  STORAGE_REMINDER_TIME_KEY,
  STORAGE_SEASONAL_KEY,
  STORAGE_SOUND_KEY,
  persistColorMode,
  persistCurrency,
  persistLang,
  persistPaymentDetails,
  persistProfile,
  persistTheme,
} from '../services/localStorage';
import {
  ColorMode,
  CurrencyCode,
  Language,
  PaymentTransferDetails,
  ThemeId,
  UserProfile,
} from '../types/finance';
import { setHapticsEnabled } from '../utils/haptics';
import { setSoundEnabled as setAudioEngineEnabled } from '../utils/soundEffects';

const THEME_META_COLORS: Record<ThemeId, Record<ColorMode, string>> = {
  alabaster: { light: '#eef2f4', dark: '#141b1a' },
  obsidian: { light: '#eef1f6', dark: '#141821' },
  gold: { light: '#faf6ee', dark: '#1c1710' },
  mint: { light: '#eef7f4', dark: '#0f1d1b' },
};

export interface SettingsPersistenceOptions {
  lang: Language;
  currency: CurrencyCode;
  theme: ThemeId;
  colorMode: ColorMode;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  seasonalEffectsEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  paymentDetails: PaymentTransferDetails;
  profile: UserProfile;
  privacyMode: boolean;
  geminiApiKey: string;
}

/**
 * Owns the side effects that persist settings/theme preferences to
 * localStorage and keep DOM theme attributes, audio and haptics engines in
 * sync. Extracted from App.tsx without changing behavior.
 */
export function useSettingsPersistence({
  lang,
  currency,
  theme,
  colorMode,
  soundEnabled,
  hapticEnabled,
  seasonalEffectsEnabled,
  dailyReminderEnabled,
  dailyReminderTime,
  paymentDetails,
  profile,
  privacyMode,
  geminiApiKey,
}: SettingsPersistenceOptions): void {
  useEffect(() => {
    document.documentElement.lang = lang;
    persistLang(lang);
  }, [lang]);

  useEffect(() => {
    persistCurrency(currency);
  }, [currency]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = colorMode === 'dark';
    root.dataset.theme = theme;
    root.dataset.mode = colorMode;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = colorMode;
    persistTheme(theme);
    persistColorMode(colorMode);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', THEME_META_COLORS[theme]?.[colorMode] ?? '#e9eff6');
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
    persistProfile(profile);
  }, [profile]);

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

  useEffect(() => {
    persistPaymentDetails(paymentDetails);
  }, [paymentDetails]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRIVACY_KEY, String(privacyMode));
    } catch {
      // ignore
    }
  }, [privacyMode]);
}
