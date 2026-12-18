import { Language } from '../types/finance';

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

export interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike {
  results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

export function getSpeechLocale(language: Language): string {
  return language === 'my' ? 'my-MM' : 'en-US';
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export type SpeechFailureCode =
  | 'language-not-supported'
  | 'no-speech'
  | 'no-result'
  | 'network'
  | 'not-allowed'
  | 'service-not-allowed'
  | 'audio-capture'
  | 'start-failed'
  | 'unsupported'
  | (string & {});

/**
 * True when a recognition failure should trigger the friendly Myanmar speech
 * fallback (browser rejects my-MM or silently returns nothing).
 */
export function isMyanmarSpeechFailure(errorCode: string): boolean {
  return (
    errorCode === 'language-not-supported' ||
    errorCode === 'no-result' ||
    errorCode === 'no-speech'
  );
}

/** Maps a raw SpeechRecognition error event into a user-facing message key. */
export function describeSpeechError(
  errorCode: string
): 'noSpeech' | 'network' | 'permission' | 'unsupported' | 'generic' {
  if (errorCode === 'no-speech' || errorCode === 'no-result') return 'noSpeech';
  if (errorCode === 'network') return 'network';
  if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed' || errorCode === 'audio-capture') {
    return 'permission';
  }
  if (errorCode === 'language-not-supported') return 'unsupported';
  return 'generic';
}
