import { ColorMode, ThemeId } from '../types/finance';

export const VALID_THEMES: ThemeId[] = ['alabaster', 'obsidian', 'gold', 'mint'];

export function normalizeThemeId(value: unknown): ThemeId | undefined {
  if (value === 'obsidian' || value === 'dark') return 'obsidian';
  if (value === 'alabaster' || value === 'light') return 'alabaster';
  if (value === 'gold' || value === 'kyat-gold') return 'gold';
  if (value === 'mint' || value === 'mint-frost') return 'mint';
  return undefined;
}

export function normalizeColorMode(value: unknown): ColorMode | undefined {
  if (value === 'light' || value === 'dark') return value;
  return undefined;
}
