import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PAYMENT_DETAILS } from '../data/seedSplitBills';
import {
  STORAGE_CURRENCY_KEY,
  STORAGE_GEMINI_KEY,
  STORAGE_HAPTIC_KEY,
  STORAGE_LANG_KEY,
  STORAGE_MODE_KEY,
  STORAGE_PAYMENT_DETAILS_KEY,
  STORAGE_PRIVACY_KEY,
  STORAGE_PROFILE_KEY,
  STORAGE_REMINDER_ENABLED_KEY,
  STORAGE_REMINDER_TIME_KEY,
  STORAGE_SEASONAL_KEY,
  STORAGE_SOUND_KEY,
  STORAGE_THEME_KEY,
} from '../services/localStorage';
import { useSettingsPersistence, type SettingsPersistenceOptions } from './useSettingsPersistence';

const baseOptions: SettingsPersistenceOptions = {
  lang: 'en',
  currency: 'IDR',
  theme: 'alabaster',
  colorMode: 'light',
  soundEnabled: true,
  hapticEnabled: true,
  seasonalEffectsEnabled: true,
  dailyReminderEnabled: true,
  dailyReminderTime: '20:30',
  paymentDetails: DEFAULT_PAYMENT_DETAILS,
  profile: { username: 'Pite', phone: '', email: 'p@example.com' },
  privacyMode: false,
  geminiApiKey: '',
};

describe('useSettingsPersistence', () => {
  let themeMeta: HTMLMetaElement;

  beforeEach(() => {
    localStorage.clear();
    themeMeta = document.createElement('meta');
    themeMeta.name = 'theme-color';
    document.head.appendChild(themeMeta);

    const root = document.documentElement;
    root.removeAttribute('data-theme');
    root.removeAttribute('data-mode');
    root.classList.remove('dark');
    root.style.colorScheme = '';
    root.lang = '';
  });

  afterEach(() => {
    themeMeta.remove();
  });

  it('applies and persists theme, language and preferences', () => {
    const { rerender } = renderHook(
      (options: SettingsPersistenceOptions) => useSettingsPersistence(options),
      { initialProps: baseOptions }
    );

    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dataset.theme).toBe('alabaster');
    expect(document.documentElement.dataset.mode).toBe('light');
    expect(localStorage.getItem(STORAGE_THEME_KEY)).toBe('alabaster');
    expect(localStorage.getItem(STORAGE_MODE_KEY)).toBe('light');
    expect(localStorage.getItem(STORAGE_LANG_KEY)).toBe('en');
    expect(localStorage.getItem(STORAGE_CURRENCY_KEY)).toBe('IDR');
    expect(localStorage.getItem(STORAGE_PRIVACY_KEY)).toBe('false');
    expect(themeMeta.getAttribute('content')).toBe('#eef2f4');

    rerender({
      ...baseOptions,
      lang: 'my',
      currency: 'MMK',
      theme: 'obsidian',
      colorMode: 'dark',
      hapticEnabled: false,
      soundEnabled: false,
      seasonalEffectsEnabled: false,
      dailyReminderEnabled: false,
      dailyReminderTime: '07:15',
      privacyMode: true,
      geminiApiKey: '  test-key  ',
    });

    expect(document.documentElement.lang).toBe('my');
    expect(document.documentElement.dataset.theme).toBe('obsidian');
    expect(document.documentElement.dataset.mode).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(themeMeta.getAttribute('content')).toBe('#141821');
    expect(localStorage.getItem(STORAGE_THEME_KEY)).toBe('obsidian');
    expect(localStorage.getItem(STORAGE_MODE_KEY)).toBe('dark');
    expect(localStorage.getItem(STORAGE_HAPTIC_KEY)).toBe('false');
    expect(localStorage.getItem(STORAGE_SEASONAL_KEY)).toBe('false');
    expect(localStorage.getItem(STORAGE_SOUND_KEY)).toBe('false');
    expect(localStorage.getItem(STORAGE_REMINDER_ENABLED_KEY)).toBe('false');
    expect(localStorage.getItem(STORAGE_REMINDER_TIME_KEY)).toBe('07:15');
    expect(localStorage.getItem(STORAGE_GEMINI_KEY)).toBe('test-key');
    expect(localStorage.getItem(STORAGE_PRIVACY_KEY)).toBe('true');

    rerender({ ...baseOptions, geminiApiKey: '   ' });
    expect(localStorage.getItem(STORAGE_GEMINI_KEY)).toBeNull();
  });

  it('persists payment details and profile JSON', () => {
    renderHook((options: SettingsPersistenceOptions) => useSettingsPersistence(options), {
      initialProps: baseOptions,
    });

    expect(JSON.parse(localStorage.getItem(STORAGE_PROFILE_KEY) ?? '{}')).toEqual(
      baseOptions.profile
    );
    expect(JSON.parse(localStorage.getItem(STORAGE_PAYMENT_DETAILS_KEY) ?? '{}')).toEqual(
      DEFAULT_PAYMENT_DETAILS
    );
  });
});
