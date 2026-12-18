import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/finance';
import {
  getSpeechLocale,
  getSpeechRecognitionConstructor,
  SpeechRecognitionLike,
} from '../utils/speech';

interface UseVoiceCaptureOptions {
  lang: Language;
  onFinal: (text: string) => void;
  onError?: (errorCode: string) => void;
}

export interface VoiceCaptureController {
  start: () => boolean;
  stop: () => void;
  cancel: () => void;
  isListening: boolean;
  interimText: string;
  error: string;
  supported: boolean;
}

function detachRecognition(recognition: SpeechRecognitionLike | null): void {
  if (!recognition) return;
  recognition.onstart = null;
  recognition.onresult = null;
  recognition.onerror = null;
  recognition.onend = null;
}

/**
 * Shared SpeechRecognition controller used by the push-to-talk FAB and the
 * standalone Voice Log sheet. Handles interim transcripts, auto-finalization
 * and graceful fallback if the browser never fires `onend`.
 */
export function useVoiceCapture({
  lang,
  onFinal,
  onError,
}: UseVoiceCaptureOptions): VoiceCaptureController {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [error, setError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef('');
  const finalizedRef = useRef(true);
  const hadErrorRef = useRef(false);
  const fallbackTimerRef = useRef<number | null>(null);
  const onFinalRef = useRef(onFinal);
  const onErrorRef = useRef(onError);
  onFinalRef.current = onFinal;
  onErrorRef.current = onError;

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const finalize = useCallback(() => {
    if (finalizedRef.current) return;
    finalizedRef.current = true;
    const text = transcriptRef.current.replace(/\s+/g, ' ').trim();
    if (text) onFinalRef.current(text);
  }, []);

  const cancel = useCallback(() => {
    finalizedRef.current = true;
    clearFallbackTimer();
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    setIsListening(false);
    setInterimText('');
    if (recognition) {
      detachRecognition(recognition);
      try {
        recognition.abort();
      } catch {
        // ignore abort failures
      }
    }
  }, [clearFallbackTimer]);

  const start = useCallback(() => {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      setError('unsupported');
      return false;
    }

    const previous = recognitionRef.current;
    if (previous) {
      detachRecognition(previous);
      try {
        previous.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    clearFallbackTimer();
    finalizedRef.current = false;
    hadErrorRef.current = false;
    transcriptRef.current = '';
    setInterimText('');
    setError('');

    const recognition = new SpeechRecognition();
    recognition.lang = getSpeechLocale(lang);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        const alternative = event.results[index]?.[0];
        if (alternative?.transcript) transcript += `${alternative.transcript} `;
      }
      const cleaned = transcript.replace(/\s+/g, ' ').trim();
      if (cleaned) {
        transcriptRef.current = cleaned;
        setInterimText(cleaned);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      recognitionRef.current = null;
      if (event.error === 'aborted') {
        finalizedRef.current = true;
        return;
      }
      if (event.error === 'no-speech') {
        if (transcriptRef.current.trim()) {
          finalize();
          return;
        }
        finalizedRef.current = true;
        hadErrorRef.current = true;
        const code = lang === 'my' ? 'no-result' : 'no-speech';
        setError(code);
        onErrorRef.current?.(code);
        return;
      }
      finalizedRef.current = true;
      hadErrorRef.current = true;
      setError(event.error);
      onErrorRef.current?.(event.error);
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      clearFallbackTimer();
      const hadText = transcriptRef.current.trim().length > 0;
      // Browsers sometimes resolve my-MM with an empty transcript instead of an
      // explicit error; surface the same friendly fallback in that case.
      if (!hadText && lang === 'my' && !hadErrorRef.current) {
        finalizedRef.current = true;
        hadErrorRef.current = true;
        setError('no-result');
        onErrorRef.current?.('no-result');
        return;
      }
      finalize();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
      return true;
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setError('start-failed');
      onErrorRef.current?.('start-failed');
      return false;
    }
  }, [lang, finalize, clearFallbackTimer]);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      finalize();
      return;
    }
    try {
      recognition.stop();
    } catch {
      finalize();
      return;
    }
    clearFallbackTimer();
    fallbackTimerRef.current = window.setTimeout(() => {
      if (finalizedRef.current) return;
      detachRecognition(recognition);
      try {
        recognition.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
      setIsListening(false);
      finalize();
    }, 1200);
  }, [finalize, clearFallbackTimer]);

  useEffect(() => {
    return () => {
      finalizedRef.current = true;
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) {
        detachRecognition(recognition);
        try {
          recognition.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    start,
    stop,
    cancel,
    isListening,
    interimText,
    error,
    supported: getSpeechRecognitionConstructor() !== null,
  };
}
