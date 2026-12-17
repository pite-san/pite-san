import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Download,
  Image as ImageIcon,
  Loader2,
  Share2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { GlassModal } from '../ui/GlassModal';
import { StatementReceiptCard } from '../receipts/StatementReceiptCard';
import { playShutterClick } from '../../utils/sounds';
import {
  copyPngBlobToClipboard,
  downloadBlob,
  renderElementToPngBlob,
  sharePngBlob,
} from '../../utils/imageShare';

interface DateRangeStatementModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  accounts: Account[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  balance: number;
  defaultMonth: string;
  lang: Language;
  t: Translations;
}

type ImageStatus = 'idle' | 'working' | 'shared' | 'downloaded' | 'copied' | 'error';

function defaultRangeForMonth(monthKey: string): { start: string; end: string } {
  const today = new Date().toISOString().slice(0, 10);
  const [year, month] = monthKey.split('-').map(Number);
  const safeYear = Number.isFinite(year) ? year : new Date().getFullYear();
  const safeMonth = Number.isFinite(month) && month > 0 ? month : new Date().getMonth() + 1;
  const lastDay = new Date(safeYear, safeMonth, 0).getDate();
  const monthStart = `${safeYear}-${String(safeMonth).padStart(2, '0')}-01`;
  const monthEnd = `${safeYear}-${String(safeMonth).padStart(2, '0')}-${String(
    lastDay
  ).padStart(2, '0')}`;
  return {
    start: monthStart,
    end: today.startsWith(`${safeYear}-${String(safeMonth).padStart(2, '0')}`)
      ? today
      : monthEnd,
  };
}

export function DateRangeStatementModal({
  isOpen,
  onClose,
  transactions,
  accounts,
  categories,
  currency,
  balance,
  defaultMonth,
  lang,
  t,
}: DateRangeStatementModalProps) {
  const initialRange = useMemo(() => defaultRangeForMonth(defaultMonth), [defaultMonth]);
  const [startDate, setStartDate] = useState(initialRange.start);
  const [endDate, setEndDate] = useState(initialRange.end);
  const [hideDetails, setHideDetails] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [statementLang, setStatementLang] = useState<Language>(lang);
  const [imageStatus, setImageStatus] = useState<ImageStatus>('idle');
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const range = defaultRangeForMonth(defaultMonth);
    setStartDate(range.start);
    setEndDate(range.end);
    setHideDetails(true);
    setShowBalance(true);
    setStatementLang(lang);
    setImageStatus('idle');
  }, [isOpen, defaultMonth, lang]);

  const normalizedRange = useMemo(() => {
    if (!startDate || !endDate) return { start: startDate, end: endDate };
    return startDate <= endDate
      ? { start: startDate, end: endDate }
      : { start: endDate, end: startDate };
  }, [startDate, endDate]);

  const filteredTransactions = useMemo(
    () =>
      transactions.filter(
        (tx) =>
          !normalizedRange.start ||
          !normalizedRange.end ||
          (tx.date >= normalizedRange.start && tx.date <= normalizedRange.end)
      ),
    [transactions, normalizedRange]
  );

  const renderBlob = async () => {
    if (!receiptRef.current) throw new Error('Statement preview is not ready');
    const blob = await renderElementToPngBlob(receiptRef.current);
    playShutterClick();
    return blob;
  };

  const filename = `pite-san-statement-${normalizedRange.start || 'start'}_${
    normalizedRange.end || 'end'
  }.png`;

  const handleShare = async () => {
    if (imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderBlob();
      const result = await sharePngBlob(
        blob,
        filename,
        `${t.appName} — ${t.photoStatementTitle}`,
        `${t.photoStatementTitle}: ${normalizedRange.start} – ${normalizedRange.end}`
      );
      setImageStatus(
        result === 'shared' ? 'shared' : result === 'downloaded' ? 'downloaded' : 'idle'
      );
    } catch {
      setImageStatus('error');
    }
  };

  const handleDownload = async () => {
    if (imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderBlob();
      downloadBlob(blob, filename);
      setImageStatus('downloaded');
    } catch {
      setImageStatus('error');
    }
  };

  const handleCopy = async () => {
    if (imageStatus === 'working') return;
    setImageStatus('working');
    try {
      const blob = await renderBlob();
      const ok = await copyPngBlobToClipboard(blob);
      setImageStatus(ok ? 'copied' : 'error');
    } catch {
      setImageStatus('error');
    }
  };

  const statusText =
    imageStatus === 'working'
      ? t.generatingImage
      : imageStatus === 'shared'
      ? t.sharedSuccess
      : imageStatus === 'downloaded'
      ? t.downloadedSuccess
      : imageStatus === 'copied'
      ? t.copiedImage
      : imageStatus === 'error'
      ? t.imageShareError
      : '';

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.photoStatementTitle}
      subtitle={t.photoStatementSubtitle}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Statement Language */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-semibold text-slate-500">
            {t.statementLanguageLabel}:
          </span>
          <div className="neu-inset p-1 rounded-xl inline-flex items-center gap-1">
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'my', label: 'မြန်မာ' },
              ] as const
            ).map((item) => {
              const active = statementLang === item.code;
              return (
                <motion.button
                  key={item.code}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => setStatementLang(item.code)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="statement-lang-pill"
                      transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.startDateLabel}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setImageStatus('idle');
              }}
              className="w-full neu-inset rounded-2xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.endDateLabel}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setImageStatus('idle');
              }}
              className="w-full neu-inset rounded-2xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2.5">
          <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-slate-700">
                {t.hidePrivateDetailsLabel}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {t.hidePrivateDetailsHint}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hideDetails}
              onClick={() => {
                setHideDetails((prev) => !prev);
                setImageStatus('idle');
              }}
              className={`relative w-12 h-7 rounded-full shrink-0 transition-colors cursor-pointer ${
                hideDetails ? 'bg-sky-500' : 'bg-slate-300/60'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm ${
                  hideDetails ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-semibold text-slate-700">
              {t.showCurrentBalanceLabel}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showBalance}
              onClick={() => {
                setShowBalance((prev) => !prev);
                setImageStatus('idle');
              }}
              className={`relative w-12 h-7 rounded-full shrink-0 transition-colors cursor-pointer ${
                showBalance ? 'bg-emerald-500' : 'bg-slate-300/60'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-sm ${
                  showBalance ? 'right-1' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Range summary */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 px-0.5">
          <CalendarDays className="w-3.5 h-3.5 text-sky-600" />
          <span>
            {normalizedRange.start} – {normalizedRange.end}
          </span>
          <span className="ml-auto neu-inset px-2.5 py-1 rounded-full text-[11px] text-slate-600">
            {filteredTransactions.length}
          </span>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="neu-inset rounded-2xl px-4 py-3 text-xs font-medium text-slate-500 text-center">
            {t.statementEmpty}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2.5">
          <motion.button
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 480, damping: 22 }}
            type="button"
            disabled={imageStatus === 'working'}
            onClick={handleShare}
            className="w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {imageStatus === 'working' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>{t.shareToWhatsapp}</span>
          </motion.button>

          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
              type="button"
              disabled={imageStatus === 'working'}
              onClick={handleDownload}
              className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadPng}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
              type="button"
              disabled={imageStatus === 'working'}
              onClick={handleCopy}
              className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{t.copyImage}</span>
            </motion.button>
          </div>

          {statusText && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-center text-[11px] font-semibold rounded-xl px-3 py-2 ${
                imageStatus === 'error'
                  ? 'bg-rose-100/80 text-rose-700'
                  : 'neu-inset text-slate-600'
              }`}
            >
              {statusText}
            </motion.div>
          )}
        </div>

        {/* Off-screen receipt node used for PNG capture */}
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-10000px',
            top: 0,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <StatementReceiptCard
            ref={receiptRef}
            transactions={filteredTransactions}
            accounts={accounts}
            categories={categories}
            currency={currency}
            startDate={normalizedRange.start}
            endDate={normalizedRange.end}
            hideDetails={hideDetails}
            showBalance={showBalance}
            balance={balance}
            lang={statementLang}
          />
        </div>
      </div>
    </GlassModal>
  );
}
