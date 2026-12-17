import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Pencil, PieChart, Target, X } from 'lucide-react';
import {
  CurrencyCode,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';

interface MonthlyInsightsCardProps {
  transactions: Transaction[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  /** Monthly budget limit already converted into the display currency (0 = unset). */
  budgetAmount: number;
  privacyMode: boolean;
  t: Translations;
  onSaveBudget: (amount: number | null) => void;
}

const MAX_BREAKDOWN_ROWS = 4;

export function MonthlyInsightsCard({
  transactions,
  categories,
  currency,
  budgetAmount,
  privacyMode,
  t,
  onSaveBudget,
}: MonthlyInsightsCardProps) {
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
        return { catId, category, amount, pct, style };
      })
      .sort((a, b) => b.amount - a.amount);

    return { slices: items, totalExpense: grandTotal };
  }, [transactions, categories, currency]);

  const topSlices = slices.slice(0, MAX_BREAKDOWN_ROWS);
  const otherSlices = slices.slice(MAX_BREAKDOWN_ROWS);
  const otherAmount = otherSlices.reduce((sum, slice) => sum + slice.amount, 0);
  const otherPct = totalExpense > 0 ? (otherAmount / totalExpense) * 100 : 0;

  const [editingBudget, setEditingBudget] = useState(false);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (editingBudget) return;
    setDraft(budgetAmount > 0 ? String(Math.round(budgetAmount)) : '');
  }, [budgetAmount, editingBudget]);

  const ratio = budgetAmount > 0 ? totalExpense / budgetAmount : 0;
  const usedPct = Math.min(100, ratio * 100);
  const remaining = budgetAmount - totalExpense;
  const isWarm = ratio >= 0.8;

  const handleSaveBudget = () => {
    const parsed = parseAmountInput(draft);
    onSaveBudget(Number.isFinite(parsed) && parsed > 0 ? parsed : null);
    setEditingBudget(false);
  };

  const money = (value: number, options?: { showPlus?: boolean }) =>
    privacyMode ? '••••••' : formatCurrency(value, currency, options);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="glass-neu rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800">
            {t.spendingBreakdownTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{t.spendingBreakdownSubtitle}</p>
        </div>
        <span className="neu-icon-well w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 shrink-0">
          <PieChart className="w-4 h-4" />
        </span>
      </div>

      {slices.length === 0 ? (
        <div className="neu-inset rounded-2xl p-5 text-center text-xs sm:text-sm text-slate-500">
          {t.noExpensesShort}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Compact stacked breakdown bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">{t.topCategoriesLabel}</span>
              <span className="font-bold text-slate-800 tabular-nums">
                {privacyMode ? '••••••' : <AnimatedNumber value={totalExpense} currency={currency} />}
              </span>
            </div>
            <div className="neu-inset h-4 rounded-full overflow-hidden p-0.5 flex gap-0.5">
              {topSlices.map((slice, index) => (
                <motion.span
                  key={slice.catId}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(slice.pct, 3)}%` }}
                  transition={{
                    type: 'spring',
                    stiffness: 150,
                    damping: 22,
                    delay: index * 0.04,
                  }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: slice.style.hex }}
                  title={`${getCategoryDisplayName(slice.category, t)} · ${slice.pct.toFixed(
                    0
                  )}%`}
                />
              ))}
              {otherPct > 0 && (
                <motion.span
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(otherPct, 3)}%` }}
                  transition={{ type: 'spring', stiffness: 150, damping: 22, delay: 0.2 }}
                  className="h-full rounded-full bg-slate-400"
                  title={`${t.otherCategories} · ${otherPct.toFixed(0)}%`}
                />
              )}
            </div>
          </div>

          {/* Top category rows */}
          <div className="space-y-2.5">
            {topSlices.map((slice) => (
              <div key={slice.catId} className="flex items-center justify-between gap-2 text-xs">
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
                    {getCategoryDisplayName(slice.category, t)}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="font-bold text-slate-800">{money(slice.amount)}</span>
                  <span className="text-[11px] font-semibold text-slate-500 w-10 text-right">
                    {slice.pct.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
            {otherAmount > 0 && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-slate-200/70 text-slate-600 flex items-center justify-center shrink-0">
                    <PieChart className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-semibold text-slate-700 truncate">
                    {t.otherCategories}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="font-bold text-slate-800">{money(otherAmount)}</span>
                  <span className="text-[11px] font-semibold text-slate-500 w-10 text-right">
                    {otherPct.toFixed(0)}%
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Soft monthly budget goal */}
      <div className="mt-5 pt-4 border-t border-white/70">
        {editingBudget ? (
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Target className="w-4 h-4 text-amber-600" />
              <span>{t.monthlyBudgetLabel}</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="0"
                className="w-full neu-inset rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={handleSaveBudget}
                aria-label={t.saveBudget}
                className="neu-btn-primary w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Check className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => setEditingBudget(false)}
                aria-label={t.cancel}
                className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
            {budgetAmount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSaveBudget(null);
                  setEditingBudget(false);
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                {t.clearBudget}
              </button>
            )}
          </div>
        ) : budgetAmount > 0 ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Target className={`w-4 h-4 ${isWarm ? 'text-amber-600' : 'text-emerald-600'}`} />
                <span>{t.monthlyBudgetLabel}</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800 tabular-nums">
                  {money(budgetAmount)}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingBudget(true)}
                  aria-label={t.editBudget}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="neu-inset h-3 rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usedPct}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                className={`h-full rounded-full transition-colors duration-700 ${
                  isWarm
                    ? 'bg-gradient-to-r from-amber-300 to-amber-500'
                    : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                }`}
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className={`font-semibold ${isWarm ? 'text-amber-700' : 'text-emerald-700'}`}>
                {usedPct.toFixed(0)}% {t.budgetProgress}
              </span>
              <span className="font-medium text-slate-500">
                {remaining >= 0
                  ? `${t.budgetRemaining}: ${money(remaining)}`
                  : t.budgetOver}
              </span>
            </div>
            {ratio >= 0.8 && (
              <p className="text-[11px] font-medium text-amber-700/90 leading-snug">
                {remaining >= 0 ? t.budgetReached : t.budgetOver}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditingBudget(true)}
            className="w-full flex items-center justify-between gap-3 rounded-2xl neu-inset px-3.5 py-2.5 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Target className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-slate-700">
                  {t.setMonthlyBudget}
                </span>
                <span className="block text-[11px] text-slate-500 truncate">
                  {t.monthlyBudgetHint}
                </span>
              </span>
            </span>
            <Pencil className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        )}
      </div>
    </motion.section>
  );
}
