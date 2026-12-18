import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PieChart } from 'lucide-react';
import {
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';

interface CategoryBreakdownCardProps {
  transactions: Transaction[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  lang: Language;
  privacyMode: boolean;
  t: Translations;
}

export function CategoryBreakdownCard({
  transactions,
  categories,
  currency,
  lang,
  privacyMode,
  t,
}: CategoryBreakdownCardProps) {
  const { slices, totalExpense } = useMemo(() => {
    const totals = new Map<string, number>();
    let grandTotal = 0;

    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      const amt = convertCurrency(tx.amount, tx.currency, currency);
      totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + amt);
      grandTotal += amt;
    }

    const items = Array.from(totals.entries())
      .map(([catId, amount]) => {
        const category = categories.find((c) => c.id === catId);
        const accentKey = category?.accent ?? 'slate';
        const style = ACCENT_STYLES[accentKey] || ACCENT_STYLES.slate;
        const pct = grandTotal > 0 ? (amount / grandTotal) * 100 : 0;
        return {
          catId,
          category,
          amount,
          pct,
          style,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return { slices: items, totalExpense: grandTotal };
  }, [transactions, categories, currency]);

  // SVG Donut ring geometry
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const donutSegments = slices.map((slice) => {
    const fraction = totalExpense > 0 ? slice.amount / totalExpense : 0;
    const dashLength = Math.max(fraction * circumference - (slices.length > 1 ? 3 : 0), 0);
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;
    return {
      ...slice,
      dashLength,
      dashOffset,
    };
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className="glass-neu rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800">
            {t.categoryBreakdownTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.categoryBreakdownSubtitle}</p>
        </div>
        <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 shrink-0">
          <PieChart className="w-4 h-4" />
        </span>
      </div>

      {slices.length === 0 ? (
        <div className="neu-inset rounded-2xl p-8 text-center text-xs sm:text-sm text-slate-500">
          {t.noExpenseBreakdown}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Donut Chart */}
          <div className="relative flex items-center justify-center py-2">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                {/* Base Inset Track */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="rgba(203, 213, 225, 0.45)"
                  strokeWidth="16"
                />
                {donutSegments.map((seg, index) => (
                  <motion.circle
                    key={seg.catId}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.style.hex}
                    strokeWidth="16"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 ${circumference}` }}
                    animate={{
                      strokeDasharray: `${seg.dashLength} ${circumference}`,
                      strokeDashoffset: seg.dashOffset,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 120,
                      damping: 20,
                      delay: index * 0.04,
                    }}
                  />
                ))}
              </svg>

              {/* Center Total */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {t.totalSpentLabel}
                </span>
                <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 leading-tight">
                  {privacyMode ? (
                    '••••••'
                  ) : (
                    <AnimatedNumber value={totalExpense} currency={currency} />
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Animated Progress Bars */}
          <div className="space-y-3.5">
            {slices.map((slice, idx) => (
              <div key={slice.catId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${slice.style.iconBg} ${slice.style.iconText} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon
                        name={slice.category?.icon ?? 'sparkles'}
                        className="w-3.5 h-3.5"
                      />
                    </span>
                    <span className="font-semibold text-slate-700 truncate">
                      {getCategoryDisplayName(slice.category, t, lang)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-bold text-slate-800">
                      {privacyMode ? '••••••' : formatCurrency(slice.amount, currency)}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 w-11 text-right">
                      {slice.pct.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Progress Track */}
                <div className="neu-inset h-2.5 rounded-full overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(slice.pct, 2)}%` }}
                    transition={{
                      type: 'spring',
                      stiffness: 150,
                      damping: 22,
                      delay: idx * 0.05,
                    }}
                    className={`h-full rounded-full ${slice.style.barBg}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}
