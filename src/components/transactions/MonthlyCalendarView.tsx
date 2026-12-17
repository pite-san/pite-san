import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Gift, Plus, X } from 'lucide-react';
import { CurrencyCode, Language, Transaction } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';

interface MonthlyCalendarViewProps {
  monthKey: string; // YYYY-MM
  onChangeMonth: (nextMonthKey: string) => void;
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
  transactions: Transaction[];
  currency: CurrencyCode;
  lang: Language;
  privacyMode: boolean;
  t: Translations;
  onAddOnDay: (date: string) => void;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatMonthHeading(monthKey: string, lang: Language): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function MonthlyCalendarView({
  monthKey,
  onChangeMonth,
  selectedDate,
  onSelectDate,
  transactions,
  currency,
  lang,
  privacyMode,
  t,
  onAddOnDay,
}: MonthlyCalendarViewProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const dailyTotals = useMemo(() => {
    const map = new Map<
      string,
      {
        expense: number;
        income: number;
        hasTransfer: boolean;
        hasGift: boolean;
        count: number;
      }
    >();

    for (const tx of transactions) {
      if (!tx.date.startsWith(monthKey)) continue;
      const entry = map.get(tx.date) ?? {
        expense: 0,
        income: 0,
        hasTransfer: false,
        hasGift: false,
        count: 0,
      };
      const amt = convertCurrency(tx.amount, tx.currency, currency);
      if (tx.type === 'expense') entry.expense += amt;
      else if (tx.type === 'income') entry.income += amt;
      else entry.hasTransfer = true;
      if (tx.isGift) entry.hasGift = true;
      entry.count += 1;
      map.set(tx.date, entry);
    }

    return map;
  }, [transactions, monthKey, currency]);

  const calendarCells = useMemo(() => {
    const [year, month] = monthKey.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();
    const startWeekday = firstDay.getDay(); // 0 = Sun

    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${monthKey}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [monthKey]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className="glass-neu rounded-3xl p-4 sm:p-6"
    >
      {/* Month Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800">
            {formatMonthHeading(monthKey, lang)}
          </h3>
          <p className="text-xs text-slate-500">{t.calendarSubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              onSelectDate(null);
              onChangeMonth(shiftMonth(monthKey, -1));
            }}
            aria-label="Previous month"
            className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              onSelectDate(null);
              onChangeMonth(shiftMonth(monthKey, 1));
            }}
            aria-label="Next month"
            className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
        {t.weekdaysShort.map((wd) => (
          <div
            key={wd}
            className="text-center text-[11px] font-semibold text-slate-400 py-1 truncate"
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {calendarCells.map((cell, idx) => {
          if (!cell.day || !cell.dateStr) {
            return <div key={`empty-${idx}`} className="h-16 sm:h-20 rounded-2xl" />;
          }

          const dateStr = cell.dateStr;
          const summary = dailyTotals.get(dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === todayStr;

          return (
            <motion.button
              key={dateStr}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : dateStr)}
              className={`relative h-16 sm:h-20 rounded-2xl p-1.5 sm:p-2 flex flex-col justify-between text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-800 text-white shadow-md'
                  : summary
                  ? 'neu-btn text-slate-800'
                  : 'bg-white/35 border border-white/60 text-slate-600 hover:bg-white/60'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs sm:text-sm font-bold ${
                    isSelected
                      ? 'text-white'
                      : isToday
                      ? 'text-sky-600'
                      : 'text-slate-700'
                  }`}
                >
                  {cell.day}
                </span>

                {/* Activity indicator dots */}
                {summary && (
                  <span className="flex items-center gap-0.5">
                    {summary.hasGift && (
                      <span
                        title={t.giftBadge}
                        aria-label={t.giftBadge}
                        className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full ${
                          isSelected
                            ? 'bg-emerald-300/30 text-emerald-200'
                            : 'bg-emerald-100 text-emerald-600'
                        }`}
                      >
                        <Gift className="w-2.5 h-2.5" />
                      </span>
                    )}
                    {summary.income > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    )}
                    {summary.expense > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    )}
                    {summary.hasTransfer && (
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                    )}
                  </span>
                )}
              </div>

              {/* Compact Daily Spend / Income Indicator */}
              {summary ? (
                <div className="w-full overflow-hidden space-y-0.5">
                  {summary.expense > 0 && (
                    <div
                      className={`text-[9px] sm:text-[10px] font-bold tabular-nums truncate ${
                        isSelected ? 'text-rose-200' : 'text-rose-600'
                      }`}
                    >
                      {privacyMode
                        ? '•••'
                        : `-${formatCurrency(summary.expense, currency, { compact: true })}`}
                    </div>
                  )}
                  {summary.income > 0 && (
                    <div
                      className={`text-[9px] sm:text-[10px] font-bold tabular-nums truncate ${
                        isSelected ? 'text-emerald-200' : 'text-emerald-600'
                      }`}
                    >
                      {privacyMode
                        ? '•••'
                        : `+${formatCurrency(summary.income, currency, { compact: true })}`}
                    </div>
                  )}
                </div>
              ) : isToday ? (
                <span
                  className={`text-[9px] font-semibold truncate ${
                    isSelected ? 'text-sky-200' : 'text-sky-500'
                  }`}
                >
                  {t.todayLabel}
                </span>
              ) : null}
            </motion.button>
          );
        })}
      </div>

      {/* Selected Day Quick Action Bar */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 pt-3.5 border-t border-white/70 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="text-xs font-semibold text-slate-600">
            {t.showingDayPrefix}:{' '}
            <span className="text-slate-800 font-bold">{selectedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => onSelectDate(null)}
              className="neu-btn px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.clearDayFilter}</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => onAddOnDay(selectedDate)}
              className="neu-btn-primary px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addOnSelectedDay}</span>
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
}
