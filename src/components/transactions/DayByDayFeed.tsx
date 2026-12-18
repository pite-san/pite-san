import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  CalendarX2,
  Gift,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { getAccountDisplayName } from '../../utils/accountHelpers';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';
import { ContactAvatar } from '../ui/ContactAvatar';

interface DayByDayFeedProps {
  transactions: Transaction[];
  accounts: Account[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  lang: Language;
  selectedDate: string | null;
  privacyMode: boolean;
  t: Translations;
  onEdit: (tx: Transaction) => void;
  onDelete: (txId: string) => void;
  onAddNew: (date?: string) => void;
  onClearDayFilter?: () => void;
}

function formatDayHeading(dateStr: string, lang: Language): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
}

export function DayByDayFeed({
  transactions,
  accounts,
  categories,
  currency,
  lang,
  selectedDate,
  privacyMode,
  t,
  onEdit,
  onDelete,
  onAddNew,
  onClearDayFilter,
}: DayByDayFeedProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const groupedDays = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    const sorted = [...transactions].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });

    for (const tx of sorted) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }

    return Array.from(map.entries()).map(([date, items]) => {
      let dayNet = 0;
      for (const tx of items) {
        const amt = convertCurrency(tx.amount, tx.currency, currency);
        if (tx.type === 'income') dayNet += amt;
        else if (tx.type === 'expense') dayNet -= amt;
      }
      return { date, items, dayNet };
    });
  }, [transactions, currency]);

  if (groupedDays.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-neu rounded-3xl p-8 text-center"
      >
        <div className="neu-icon-well w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-slate-400 mb-3">
          <CalendarX2 className="w-5 h-5" />
        </div>
        <h3 className="text-sm sm:text-base font-bold text-slate-700">
          {selectedDate ? t.noTransactionsDay : t.noTransactionsMonth}
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => onAddNew(selectedDate ?? undefined)}
            className="neu-btn-primary px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{selectedDate ? t.addOnSelectedDay : t.logTransaction}</span>
          </motion.button>
          {selectedDate && onClearDayFilter && (
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onClearDayFilter}
              className="neu-btn px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 cursor-pointer"
            >
              {t.clearDayFilter}
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {groupedDays.map((group) => (
          <motion.section
            key={group.date}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 21, mass: 0.72 }}
            className="glass-neu rounded-3xl p-4 sm:p-5"
          >
            {/* Date Header + Daily Net Total */}
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-white/70">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-800">
                  {formatDayHeading(group.date, lang)}
                </h3>
                {group.date === todayStr && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100/80 text-sky-700 border border-sky-200/70">
                    {t.todayLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 hidden sm:inline">{t.dailyNetLabel}:</span>
                <span
                  className={`font-bold tabular-nums px-2.5 py-0.5 rounded-full ${
                    group.dayNet > 0.01
                      ? 'bg-emerald-50/90 text-emerald-700'
                      : group.dayNet < -0.01
                      ? 'bg-rose-50/90 text-rose-700'
                      : 'bg-slate-100/80 text-slate-600'
                  }`}
                >
                  {privacyMode
                    ? '••••••'
                    : formatCurrency(group.dayNet, currency, { showPlus: true })}
                </span>
              </div>
            </div>

            {/* Individual Entries */}
            <div className="space-y-2.5">
              {group.items.map((tx) => {
                const fromAcc = accounts.find((a) => a.id === tx.accountId);
                const toAcc = tx.toAccountId
                  ? accounts.find((a) => a.id === tx.toAccountId)
                  : undefined;
                const category = categories.find((c) => c.id === tx.categoryId);
                const style =
                  tx.type === 'transfer'
                    ? ACCENT_STYLES.sky
                    : ACCENT_STYLES[category?.accent ?? 'slate'] || ACCENT_STYLES.slate;

                const convertedAmount = convertCurrency(tx.amount, tx.currency, currency);
                const fromName = fromAcc ? getAccountDisplayName(fromAcc, t) : '—';
                const toName = toAcc ? getAccountDisplayName(toAcc, t) : '—';

                const primaryTitle =
                  tx.note ||
                  (tx.type === 'transfer'
                    ? `${fromName} → ${toName}`
                    : getCategoryDisplayName(category, t, lang));

                return (
                  <motion.div
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ x: 3, y: -1, scale: 1.006 }}
                    whileTap={{ scale: 0.975 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 19, mass: 0.7 }}
                    onClick={() => onEdit(tx)}
                    className="neu-btn rounded-2xl p-3 flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`neu-icon-well w-10 h-10 rounded-xl bg-gradient-to-br ${style.iconBg} ${style.iconText} flex items-center justify-center shrink-0`}
                      >
                        {tx.type === 'transfer' ? (
                          <ArrowLeftRight className="w-4 h-4" />
                        ) : (
                          <CategoryIcon
                            name={category?.icon ?? 'sparkles'}
                            className="w-4 h-4"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                            {primaryTitle}
                          </span>
                          {tx.isGift && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0">
                              <Gift className="w-2.5 h-2.5" />
                              {t.giftBadge}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                          <span className="font-medium text-slate-600">
                            {tx.type === 'transfer'
                              ? t.transferLabel
                              : getCategoryDisplayName(category, t, lang)}
                          </span>
                          <span>·</span>
                          <span className="truncate">
                            {tx.type === 'transfer' ? `${fromName} → ${toName}` : fromName}
                          </span>
                          {tx.isGift && tx.personName && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1 truncate text-emerald-700/80">
                                <ContactAvatar
                                  name={tx.personName}
                                  avatar={tx.personAvatar}
                                  size="xs"
                                  static
                                />
                                <span className="truncate">
                                  {t.giftFromPrefix} {tx.personName}
                                </span>
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-bold tabular-nums ${
                          tx.type === 'income'
                            ? 'text-emerald-700'
                            : tx.type === 'expense'
                            ? 'text-rose-700'
                            : 'text-sky-700'
                        }`}
                      >
                        {privacyMode
                          ? '••••••'
                          : tx.type === 'income'
                          ? formatCurrency(convertedAmount, currency, { showPlus: true })
                          : tx.type === 'expense'
                          ? formatCurrency(-convertedAmount, currency)
                          : formatCurrency(convertedAmount, currency)}
                      </span>

                      <div className="hidden sm:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          aria-label={t.editTransactionTitle}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(tx);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/80 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={t.deleteAccount}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(tx.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/80 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  );
}
