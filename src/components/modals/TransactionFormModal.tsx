import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Gift,
  HeartHandshake,
  Loader2,
  Mic,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, convertCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { getAccountDisplayName } from '../../utils/accountHelpers';
import { SmartLogParseResult, parseSmartLog } from '../../utils/smartLogParser';
import { parseSmartLogWithGemini } from '../../utils/geminiParser';
import {
  getSpeechLocale,
  getSpeechRecognitionConstructor,
  SpeechRecognitionLike,
} from '../../utils/speech';
import { playPop } from '../../utils/sounds';
import { triggerHaptic } from '../../utils/haptics';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';
import { ContactAvatarPicker } from '../ui/ContactAvatar';
import { GlassModal } from '../ui/GlassModal';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction: Transaction | null;
  defaultDate?: string | null;
  accounts: Account[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  lang: Language;
  recentAccountId?: string | null;
  frequentCategoryIds?: string[];
  /** Voice transcript to pre-fill when the modal opens from push-to-talk. */
  initialSmartText?: string | null;
  /** Already-parsed result (offline or Gemini) for the initial transcript. */
  initialParse?: SmartLogParseResult | null;
  /** Optional Gemini API key stored only in local device localStorage. */
  geminiApiKey?: string;
  /** Focus the Smart Quick-Log input on open (used by Burmese keyboard fallback). */
  autoFocusQuickLog?: boolean;
  t: Translations;
  onSave: (payload: Omit<Transaction, 'id' | 'createdAt'> & { id?: string }) => void;
  onDelete?: (txId: string) => void;
  onOpenCategoryManager: () => void;
}

export function TransactionFormModal({
  isOpen,
  onClose,
  editingTransaction,
  defaultDate,
  accounts,
  categories,
  currency,
  lang,
  recentAccountId,
  frequentCategoryIds,
  initialSmartText,
  initialParse,
  geminiApiKey,
  autoFocusQuickLog = false,
  t,
  onSave,
  onDelete,
  onOpenCategoryManager,
}: TransactionFormModalProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [isGift, setIsGift] = useState(false);
  const [personName, setPersonName] = useState('');
  const [personAvatar, setPersonAvatar] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [quickLogText, setQuickLogText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechLang, setSpeechLang] = useState<Language>(lang);
  const [speechError, setSpeechError] = useState('');
  const [speechSupported] = useState(
    () => getSpeechRecognitionConstructor() !== null
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const quickLogInputRef = useRef<HTMLInputElement | null>(null);
  const speechHadResultRef = useRef(false);
  const speechErroredRef = useRef(false);
  const initialAppliedRef = useRef(false);

  const currencyMeta = CURRENCIES[currency];
  const smartLogCopy =
    lang === 'my'
      ? {
          placeholder: 'ဥပမာ - ကော်ဖီ 25000 cash...',
          listening: 'နားထောင်နေသည်...',
          micLabel: 'အသံဖြင့် မှတ်တမ်းတင်ရန်',
          micError: 'မိုက်ခရိုဖုန်း အသုံးပြု၍ မရပါ။',
          languageLabel: 'အသံဘာသာစကား',
        }
      : {
          placeholder: 'e.g. Coffee 25k cash...',
          listening: 'Listening...',
          micLabel: 'Log by voice',
          micError: 'Microphone is unavailable right now.',
          languageLabel: 'Voice language',
        };

  const quickCategories = useMemo(() => {
    if (!frequentCategoryIds || frequentCategoryIds.length === 0) return [];
    const seen = new Set<string>();
    const result: TransactionCategory[] = [];
    for (const id of frequentCategoryIds) {
      if (seen.has(id)) continue;
      const cat = categories.find((c) => c.id === id);
      if (!cat) continue;
      seen.add(id);
      result.push(cat);
      if (result.length >= 4) break;
    }
    return result;
  }, [frequentCategoryIds, categories]);

  const availableCategories = useMemo(() => {
    if (type === 'transfer') {
      return categories;
    }
    return categories.filter((c) => c.kind === type || c.kind === 'both');
  }, [categories, type]);

  // Gift entries never touch partner ledgers / owed balances, so restrict the
  // chosen account to standard (personal) accounts while the gift flag is on.
  const accountChoices = useMemo(
    () =>
      type === 'income' && isGift
        ? accounts.filter((account) => account.kind === 'standard')
        : accounts,
    [accounts, type, isGift]
  );

  const applySmartResult = useCallback(
    (result: SmartLogParseResult) => {
      setType(result.type);
      if (result.amount !== null) {
        setAmountInput(String(result.amount));
      }
      if (result.accountMatched && result.accountId) {
        const matched = accounts.find((account) => account.id === result.accountId);
        if (!result.isGift || matched?.kind === 'standard') {
          setAccountId(result.accountId);
        } else {
          const standard = accounts.find((account) => account.kind === 'standard');
          if (standard) setAccountId(standard.id);
        }
      }
      if (result.type === 'transfer' && result.toAccountId) {
        setToAccountId(result.toAccountId);
      }
      if (result.categoryMatched && result.categoryId) {
        setCategoryId(result.categoryId);
      } else if (result.isGift) {
        const giftCategory = categories.find(
          (category) =>
            category.defaultKey === 'gifts' &&
            (category.kind === 'income' || category.kind === 'both')
        );
        if (giftCategory) setCategoryId(giftCategory.id);
      }
      if (result.dateMatched) {
        setDate(result.date);
      }
      setIsGift(result.isGift);
      setPersonName(result.personName ?? '');
      setNote(result.note);
    },
    [accounts, categories]
  );

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDelete(false);
    setErrorMsg('');

    const standardAcc = accounts.find((a) => a.kind === 'standard') ?? accounts[0];
    const preferredAccount =
      (recentAccountId ? accounts.find((a) => a.id === recentAccountId) : undefined) ??
      standardAcc ??
      accounts[0];
    const secondAcc =
      accounts.find((a) => a.id !== preferredAccount?.id && a.kind === 'partner') ??
      accounts.find((a) => a.id !== preferredAccount?.id) ??
      accounts[0];

    if (editingTransaction) {
      setType(editingTransaction.type);
      const converted = convertCurrency(
        editingTransaction.amount,
        editingTransaction.currency,
        currency
      );
      const rounded =
        currencyMeta.decimals === 0 ? Math.round(converted) : Number(converted.toFixed(2));
      setAmountInput(String(rounded));
      setAccountId(editingTransaction.accountId);
      setToAccountId(editingTransaction.toAccountId ?? secondAcc?.id ?? '');
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note);
      setIsGift(editingTransaction.isGift === true);
      setPersonName(editingTransaction.personName ?? '');
      setPersonAvatar(editingTransaction.personAvatar ?? '');
    } else {
      setType('expense');
      setAmountInput('');
      setAccountId(preferredAccount?.id ?? '');
      setToAccountId(secondAcc?.id ?? '');
      const firstExpenseCat =
        categories.find((c) => c.kind === 'expense' || c.kind === 'both') ?? categories[0];
      setCategoryId(firstExpenseCat?.id ?? '');
      setDate(defaultDate || new Date().toISOString().slice(0, 10));
      setNote('');
      setIsGift(false);
      setPersonName('');
      setPersonAvatar('');
    }
    setAiBusy(false);
    initialAppliedRef.current = false;
  }, [isOpen, editingTransaction, defaultDate, currency, recentAccountId]);

  // Keep categoryId valid when switching between expense and income
  useEffect(() => {
    if (availableCategories.length === 0) return;
    if (!availableCategories.some((c) => c.id === categoryId)) {
      setCategoryId(availableCategories[0].id);
    }
  }, [availableCategories, categoryId]);

  // Keep the account valid when the gift flag restricts choices to standard accounts.
  useEffect(() => {
    if (accountChoices.length === 0) return;
    if (!accountChoices.some((account) => account.id === accountId)) {
      setAccountId(accountChoices[0].id);
    }
  }, [accountChoices, accountId]);

  const smartPreview = useMemo(() => {
    if (editingTransaction || !quickLogText.trim()) return null;
    return parseSmartLog(quickLogText, {
      accounts,
      categories,
      recentAccountId,
      currency,
    });
  }, [quickLogText, accounts, categories, recentAccountId, currency, editingTransaction]);

  // Apply a voice-parsed result exactly once when the modal opens.
  useEffect(() => {
    if (!isOpen || editingTransaction || !initialParse) return;
    applySmartResult(initialParse);
    initialAppliedRef.current = true;
  }, [isOpen, editingTransaction, initialParse, applySmartResult]);

  useEffect(() => {
    if (!smartPreview || editingTransaction) return;
    // The initial voice parse already populated the form; let the next manual
    // edit drive the offline preview again.
    if (initialAppliedRef.current) {
      initialAppliedRef.current = false;
      return;
    }
    applySmartResult(smartPreview);
  }, [smartPreview, editingTransaction, applySmartResult]);

  // Optional AI refinement: instant offline preview first, then Gemini when a
  // key is configured. Any failure silently keeps the offline result.
  useEffect(() => {
    if (!isOpen || editingTransaction) return;
    const key = geminiApiKey?.trim();
    const text = quickLogText.trim();
    if (!key || !text) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setAiBusy(true);
      void parseSmartLogWithGemini(
        text,
        { accounts, categories, recentAccountId, currency },
        key,
        lang
      )
        .then((result) => {
          if (!cancelled && result) applySmartResult(result);
        })
        .finally(() => {
          if (!cancelled) setAiBusy(false);
        });
    }, 750);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isOpen,
    editingTransaction,
    quickLogText,
    geminiApiKey,
    accounts,
    categories,
    recentAccountId,
    currency,
    lang,
    applySmartResult,
  ]);

  // Reset quick-log state whenever the modal opens, closes, or switches mode.
  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      speechHadResultRef.current = false;
      setIsListening(false);
      setQuickLogText('');
      setSpeechError('');
      setAiBusy(false);
      return;
    }
    setIsListening(false);
    setQuickLogText(initialSmartText ?? '');
    setSpeechError('');
    setSpeechLang(lang);
  }, [isOpen, lang, editingTransaction, initialSmartText]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !autoFocusQuickLog) return;
    const timer = window.setTimeout(() => {
      quickLogInputRef.current?.focus();
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isOpen, autoFocusQuickLog]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore speech recognition stop errors
    }
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) return;

    setSpeechError('');
    speechHadResultRef.current = false;
    speechErroredRef.current = false;

    const previous = recognitionRef.current;
    if (previous) {
      try {
        previous.abort();
      } catch {
        // ignore speech recognition abort errors
      }
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = getSpeechLocale(speechLang);
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSpeechError('');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index];
        const alternative = result?.[0];
        if (alternative?.transcript) transcript += `${alternative.transcript} `;
      }
      const cleaned = transcript.replace(/\s+/g, ' ').trim();
      if (cleaned) {
        speechHadResultRef.current = true;
        setQuickLogText(cleaned);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      recognitionRef.current = null;
      speechHadResultRef.current = false;
      if (event.error === 'aborted') return;
      speechErroredRef.current = true;
      if (event.error === 'language-not-supported') {
        setSpeechError(speechLang === 'my' ? 'my-unsupported' : 'unsupported');
      } else if (event.error === 'no-speech') {
        setSpeechError(speechLang === 'my' ? 'my-unsupported' : 'no-speech');
      } else if (event.error === 'network') {
        setSpeechError('network');
      } else if (
        event.error === 'not-allowed' ||
        event.error === 'service-not-allowed' ||
        event.error === 'audio-capture'
      ) {
        setSpeechError('permission');
      } else {
        setSpeechError(smartLogCopy.micError);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      if (speechHadResultRef.current) {
        speechHadResultRef.current = false;
        playPop();
        triggerHaptic();
        return;
      }
      if (speechLang === 'my' && !speechErroredRef.current) {
        setSpeechError('my-unsupported');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
      setSpeechError(smartLogCopy.micError);
    }
  }, [speechLang, smartLogCopy.micError]);

  const toggleSpeechLang = useCallback(() => {
    if (isListening) {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore speech recognition abort errors
      }
      recognitionRef.current = null;
      setIsListening(false);
    }
    setSpeechLang((current) => (current === 'en' ? 'my' : 'en'));
  }, [isListening]);

  const smartPreviewCategory = smartPreview?.categoryId
    ? categories.find((category) => category.id === smartPreview.categoryId)
    : undefined;
  const smartPreviewAccount = smartPreview?.accountId
    ? accounts.find((account) => account.id === smartPreview.accountId)
    : undefined;
  const smartPreviewAmount =
    smartPreview && smartPreview.amount !== null
      ? new Intl.NumberFormat('en-US', {
          minimumFractionDigits: currencyMeta.decimals,
          maximumFractionDigits: currencyMeta.decimals,
        }).format(smartPreview.amount)
      : '';
  const smartTypeChipClass =
    smartPreview?.type === 'income'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      : smartPreview?.type === 'transfer'
        ? 'bg-sky-50 text-sky-700 border-sky-200/70'
        : 'bg-rose-50 text-rose-700 border-rose-200/70';

  const fromAcc = accounts.find((a) => a.id === accountId);
  const toAcc = accounts.find((a) => a.id === toAccountId);
  const involvesPartner =
    (type === 'transfer' && (fromAcc?.kind === 'partner' || toAcc?.kind === 'partner')) ||
    (type !== 'transfer' && fromAcc?.kind === 'partner');
  const speechErrorMessage =
    speechError === 'my-unsupported'
      ? ''
      : speechError === 'no-speech'
        ? t.voiceNoSpeechError
        : speechError === 'network'
          ? t.voiceNetworkError
          : speechError === 'permission'
            ? t.voicePermissionError
            : speechError === 'unsupported'
              ? t.voiceMyanmarUnsupportedTitle
              : speechError;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsed = parseAmountInput(amountInput);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    if (!accountId) return;

    if (type === 'transfer' && (!toAccountId || toAccountId === accountId)) {
      setErrorMsg(t.sameAccountError);
      return;
    }

    const fallbackCategory =
      categories.find((c) => c.id === categoryId)?.id ?? categories[0]?.id ?? 'cat-gifts';

    // Gift entries are always income on a standard account, so force both when
    // the gift flag is active even if the user tweaked the type/account.
    const giftActive = type === 'income' && isGift;
    let finalAccountId = accountId;
    if (giftActive) {
      const account = accounts.find((a) => a.id === accountId);
      if (!account || account.kind !== 'standard') {
        finalAccountId = accounts.find((a) => a.kind === 'standard')?.id ?? accountId;
      }
    }

    onSave({
      id: editingTransaction?.id,
      type: giftActive ? 'income' : type,
      amount: parsed,
      currency,
      accountId: finalAccountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      categoryId: fallbackCategory,
      note: note.trim(),
      date: date || new Date().toISOString().slice(0, 10),
      isGift: giftActive ? true : undefined,
      personName: giftActive && personName.trim() ? personName.trim() : undefined,
      personAvatar: giftActive && personAvatar ? personAvatar : undefined,
    });
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTransaction ? t.editTransactionTitle : t.newTransactionTitle}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Smart Quick-Log: type or speak a natural-language entry */}
        {!editingTransaction && (
          <div className="space-y-2">
            <div
              className={`glass-neu flex items-center gap-1.5 rounded-full pl-3.5 pr-1.5 py-1.5 transition-shadow ${
                isListening
                  ? 'ring-2 ring-rose-300/70'
                  : 'focus-within:ring-2 focus-within:ring-sky-300/70'
              }`}
            >
              <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
              <input
                ref={quickLogInputRef}
                type="text"
                value={quickLogText}
                onChange={(event) => {
                  setQuickLogText(event.target.value);
                  if (speechError) setSpeechError('');
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    event.currentTarget.blur();
                  }
                }}
                placeholder={
                  isListening ? smartLogCopy.listening : smartLogCopy.placeholder
                }
                aria-label={smartLogCopy.placeholder}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="done"
                className="flex-1 min-w-0 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none py-1.5"
              />

              {speechSupported && (
                <>
                  <button
                    type="button"
                    onClick={toggleSpeechLang}
                    aria-label={smartLogCopy.languageLabel}
                    title={smartLogCopy.languageLabel}
                    className="neu-btn w-8 h-7 rounded-full text-[10px] font-bold tracking-wide text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {speechLang === 'my' ? 'MY' : 'EN'}
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={isListening ? stopListening : startListening}
                    aria-label={smartLogCopy.micLabel}
                    title={smartLogCopy.micLabel}
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isListening
                        ? 'bg-rose-500 text-white shadow-md'
                        : 'neu-btn text-slate-600'
                    }`}
                  >
                    {isListening && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full border-2 border-rose-400/80"
                        animate={{ scale: [1, 1.55], opacity: [0.7, 0] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: 'easeOut',
                        }}
                      />
                    )}
                    <Mic className="w-4 h-4 relative z-10" />
                  </motion.button>
                </>
              )}
            </div>

            {isListening && (
              <div className="flex items-center gap-1.5 px-3 text-[11px] font-semibold text-rose-600">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span>{smartLogCopy.listening}</span>
              </div>
            )}

            {aiBusy && (
              <div className="flex items-center gap-1.5 px-3 text-[11px] font-semibold text-sky-600">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>{t.smartAiSectionTitle}…</span>
              </div>
            )}

            {speechError === 'my-unsupported' && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                className="mx-1 rounded-2xl neu-inset p-3 space-y-2"
              >
                <div className="text-[11px] font-bold text-slate-700">
                  {t.voiceMyanmarUnsupportedTitle}
                </div>
                <p
                  className="text-[11px] text-slate-500 leading-snug"
                  style={lang === 'my' ? { lineHeight: 1.9 } : undefined}
                >
                  {t.voiceMyanmarUnsupportedDesc}
                </p>
                <div className="flex flex-wrap gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setSpeechLang('en');
                      setSpeechError('');
                      quickLogInputRef.current?.focus();
                    }}
                    className="neu-btn-primary px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer"
                  >
                    {t.voiceSwitchToEnglish}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setSpeechError('');
                      quickLogInputRef.current?.focus();
                    }}
                    className="neu-btn px-3 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 cursor-pointer"
                  >
                    {t.voiceUseKeyboard}
                  </motion.button>
                </div>
                <p
                  className="text-[10px] text-slate-400 leading-snug"
                  style={lang === 'my' ? { lineHeight: 1.9 } : undefined}
                >
                  {t.voiceKeyboardHint}
                </p>
              </motion.div>
            )}

            {speechError && speechError !== 'my-unsupported' && (
              <div className="px-3 text-[11px] font-medium text-rose-500">
                {speechErrorMessage}
              </div>
            )}

            {smartPreview && (
              <div
                className="flex flex-wrap items-center gap-1.5 px-1"
                aria-live="polite"
              >
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${smartTypeChipClass}`}
                >
                  {t.txTypes[smartPreview.type]}
                </span>
                {smartPreview.isGift && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200/80 bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                    <Gift className="w-2.5 h-2.5" />
                    {t.giftBadge}
                  </span>
                )}
                {smartPreviewAmount && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/80 bg-white/60 text-slate-700 backdrop-blur-sm tabular-nums">
                    {currencyMeta.symbol} {smartPreviewAmount}
                  </span>
                )}
                {smartPreviewCategory && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/80 bg-white/60 text-slate-700 backdrop-blur-sm">
                    {getCategoryDisplayName(smartPreviewCategory, t, lang)}
                  </span>
                )}
                {smartPreviewAccount && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/80 bg-white/60 text-slate-700 backdrop-blur-sm">
                    {getAccountDisplayName(smartPreviewAccount, t)}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Smart Defaults: one-tap recent category presets */}
        {!editingTransaction && quickCategories.length > 0 && (
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
              {t.recentCategories}
            </div>
            <div className="flex flex-wrap gap-2">
              {quickCategories.map((cat) => {
                const style = ACCENT_STYLES[cat.accent] || ACCENT_STYLES.slate;
                const active =
                  categoryId === cat.id && type !== 'transfer' && (cat.kind === type || cat.kind === 'both');
                return (
                  <motion.button
                    key={cat.id}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => {
                      if (cat.kind === 'income') setType('income');
                      else if (cat.kind === 'expense') setType('expense');
                      else if (type === 'transfer') setType('expense');
                      setCategoryId(cat.id);
                      setErrorMsg('');
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                      active
                        ? 'bg-white/95 border-slate-700 shadow-xs text-slate-800'
                        : 'neu-btn border-transparent text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full bg-gradient-to-br ${style.iconBg} ${style.iconText} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon name={cat.icon} className="w-3 h-3" />
                    </span>
                    <span>{getCategoryDisplayName(cat, t, lang)}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Transaction Type Tabs */}
        <div className="neu-inset p-1 rounded-2xl grid grid-cols-3 gap-1">
          {(
            [
              { key: 'expense', label: t.txTypes.expense, icon: ArrowUpRight, activeText: 'text-rose-700' },
              { key: 'income', label: t.txTypes.income, icon: ArrowDownLeft, activeText: 'text-emerald-700' },
              { key: 'transfer', label: t.txTypes.transfer, icon: ArrowLeftRight, activeText: 'text-sky-700' },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = type === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setType(item.key);
                  setErrorMsg('');
                }}
                className={`relative py-2 px-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active ? item.activeText : 'text-slate-500'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tx-type-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white/90 shadow-xs border border-white"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {type === 'transfer' && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-sky-50/75 border border-sky-200/70 text-xs text-sky-800">
            <ArrowLeftRight className="w-4 h-4 shrink-0 text-sky-600" />
            <span>{t.transferNoImpactHint}</span>
          </div>
        )}

        {/* Gift quick option: income that is not a debt */}
        {type === 'income' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !isGift;
                  setIsGift(next);
                  if (next) {
                    const giftCategory = categories.find(
                      (category) =>
                        category.defaultKey === 'gifts' &&
                        (category.kind === 'income' || category.kind === 'both')
                    );
                    if (giftCategory) setCategoryId(giftCategory.id);
                  }
                  setErrorMsg('');
                }}
                aria-pressed={isGift}
                className={`flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                  isGift
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-xs'
                    : 'neu-btn border-transparent text-slate-600'
                }`}
              >
                <Gift className={`w-4 h-4 shrink-0 ${isGift ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className="text-left">{t.giftOptionLabel}</span>
                <span
                  className={`ml-auto w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    isGift
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-slate-300 bg-white/60'
                  }`}
                >
                  {isGift && <Check className="w-3 h-3" />}
                </span>
              </button>
            </div>

            {isGift && (
              <>
                <div className="flex items-start gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50/75 border border-emerald-200/70 text-[11px] text-emerald-800">
                  <Gift className="w-3.5 h-3.5 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{t.giftHint}</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    {t.giftFromPersonLabel}
                  </label>
                  <input
                    type="text"
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder={t.giftFromPersonPlaceholder}
                    className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300/70"
                  />
                </div>
                <div className="rounded-2xl neu-inset p-3">
                  <ContactAvatarPicker
                    name={personName}
                    value={personAvatar}
                    onChange={setPersonAvatar}
                    t={t}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Amount & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.amountLabel} ({currencyMeta.code})
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                {currencyMeta.symbol}
              </span>
              <input
                type="number"
                required
                autoFocus
                inputMode="decimal"
                min="0"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="0"
                className="w-full neu-inset rounded-2xl pl-11 pr-3 py-2.5 text-base font-bold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.entryDateLabel}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full neu-inset rounded-2xl px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>
        </div>

        {/* Account Selection */}
        <div className={`grid grid-cols-1 ${type === 'transfer' ? 'sm:grid-cols-2' : ''} gap-3`}>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {type === 'transfer' ? t.fromAccountLabel : t.accountSelectLabel}
            </label>
            <select
              value={accountId}
              onChange={(e) => {
                setAccountId(e.target.value);
                setErrorMsg('');
              }}
              className="w-full neu-inset rounded-2xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            >
              {accountChoices.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {getAccountDisplayName(acc, t)} ({t.categories[acc.category]})
                </option>
              ))}
            </select>
          </div>

          {type === 'transfer' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.toAccountLabel}
              </label>
              <select
                value={toAccountId}
                onChange={(e) => {
                  setToAccountId(e.target.value);
                  setErrorMsg('');
                }}
                className="w-full neu-inset rounded-2xl px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {getAccountDisplayName(acc, t)} ({t.categories[acc.category]})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {involvesPartner && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-rose-50/75 border border-rose-200/70 text-xs text-rose-800">
            <HeartHandshake className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{t.partnerTransferHint}</span>
          </div>
        )}

        {errorMsg && (
          <div className="px-3.5 py-2 rounded-xl bg-rose-100/80 text-rose-700 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Category Picker (for Expense & Income) */}
        {type !== 'transfer' && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600">
                {t.categoryLabel}
              </label>
              <button
                type="button"
                onClick={onOpenCategoryManager}
                className="text-[11px] font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{t.manageCategories}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-0.5">
              {availableCategories.map((cat) => {
                const active = categoryId === cat.id;
                const style = ACCENT_STYLES[cat.accent] || ACCENT_STYLES.slate;
                return (
                  <motion.button
                    key={cat.id}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`px-2.5 py-2 rounded-xl flex items-center gap-2 text-left transition-all cursor-pointer border ${
                      active
                        ? 'bg-white/95 border-slate-700 shadow-xs'
                        : 'neu-btn border-transparent'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${style.iconBg} ${style.iconText} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-slate-700 truncate">
                      {getCategoryDisplayName(cat, t, lang)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.noteLabel}
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.txNotePlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {editingTransaction && onDelete ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                } else {
                  onDelete(editingTransaction.id);
                  onClose();
                }
              }}
              className={`neu-btn px-3.5 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                confirmDelete ? 'text-rose-600 bg-rose-50' : 'text-slate-500 hover:text-rose-600'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>{confirmDelete ? t.deleteConfirm : t.deleteAccount}</span>
            </motion.button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onClose}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 cursor-pointer"
            >
              {t.cancel}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="submit"
              className="neu-btn-primary px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{editingTransaction ? t.save : t.logTransaction}</span>
            </motion.button>
          </div>
        </div>
      </form>
    </GlassModal>
  );
}
