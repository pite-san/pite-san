import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Pencil,
  PieChart,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import {
  BudgetTemplateId,
  CurrencyCode,
  Language,
  Transaction,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { BUDGET_TEMPLATES, BudgetTemplate, buildBudgetFromTemplate } from '../../utils/budgetTemplates';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';

interface MonthlyInsightsCardProps {
  transactions: Transaction[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  lang: Language;
  /** Monthly budget limit already converted into the display currency (0 = unset). */
  budgetAmount: number;
  /** Per-category limits converted into the display currency. */
  categoryLimits: Record<string, number>;
  /** This month's income in the display currency, used by salary templates. */
  monthlyIncome: number;
  privacyMode: boolean;
  t: Translations;
  onSaveBudget: (amount: number | null) => void;
  onSaveCategoryBudgets: (limits: Record<string, number>) => void;
  onApplyTemplate: (
    templateId: BudgetTemplateId,
    amount: number,
    limits: Record<string, number>
  ) => void;
}

const MAX_BREAKDOWN_ROWS = 4;

export function MonthlyInsightsCard({
  transactions,
  categories,
  currency,
  lang,
  budgetAmount,
  categoryLimits,
  monthlyIncome,
  privacyMode,
  t,
  onSaveBudget,
  onSaveCategoryBudgets,
  onApplyTemplate,
}: MonthlyInsightsCardProps) {
  const { slices, totalExpense, spendByCategory } = useMemo(() => {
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

    return { slices: items, totalExpense: grandTotal, spendByCategory: totals };
  }, [transactions, categories, currency]);

  const topSlices = slices.slice(0, MAX_BREAKDOWN_ROWS);
  const otherSlices = slices.slice(MAX_BREAKDOWN_ROWS);
  const otherAmount = otherSlices.reduce((sum, slice) => sum + slice.amount, 0);
  const otherPct = totalExpense > 0 ? (otherAmount / totalExpense) * 100 : 0;

  const [editingBudget, setEditingBudget] = useState(false);
  const [draft, setDraft] = useState('');
  const [editingLimitId, setEditingLimitId] = useState<string | null>(null);
  const [limitDraft, setLimitDraft] = useState('');
  const [addingLimit, setAddingLimit] = useState(false);
  const [newLimitCategoryId, setNewLimitCategoryId] = useState('');
  const [newLimitDraft, setNewLimitDraft] = useState('');
  const [templatesOpen, setTemplatesOpen] = useState(false);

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

  const budgetRows = useMemo(
    () =>
      Object.entries(categoryLimits)
        .map(([categoryId, limit]) => {
          const category = categories.find((cat) => cat.id === categoryId);
          if (!category || !(limit > 0)) return null;
          const spent = spendByCategory.get(categoryId) ?? 0;
          const rowRatio = spent / limit;
          return {
            categoryId,
            category,
            limit,
            spent,
            ratio: rowRatio,
            pct: Math.min(100, rowRatio * 100),
            warm: rowRatio >= 0.8,
            style: ACCENT_STYLES[category.accent] || ACCENT_STYLES.slate,
          };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null)
        .sort((a, b) => b.ratio - a.ratio),
    [categoryLimits, categories, spendByCategory]
  );

  const availableCategories = useMemo(
    () =>
      categories.filter((cat) => cat.kind !== 'income' && !categoryLimits[cat.id]),
    [categories, categoryLimits]
  );

  const openAddLimit = () => {
    const first = availableCategories[0];
    setNewLimitCategoryId(first?.id ?? '');
    setNewLimitDraft('');
    setAddingLimit(true);
  };

  const handleAddLimit = () => {
    if (!newLimitCategoryId) return;
    const parsed = parseAmountInput(newLimitDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setAddingLimit(false);
      return;
    }
    onSaveCategoryBudgets({ ...categoryLimits, [newLimitCategoryId]: parsed });
    setAddingLimit(false);
    setNewLimitCategoryId('');
    setNewLimitDraft('');
  };

  const startEditLimit = (categoryId: string, currentLimit: number) => {
    setEditingLimitId(categoryId);
    setLimitDraft(String(Math.round(currentLimit)));
  };

  const handleSaveLimit = (categoryId: string) => {
    const parsed = parseAmountInput(limitDraft);
    const next = { ...categoryLimits };
    if (Number.isFinite(parsed) && parsed > 0) {
      next[categoryId] = parsed;
    } else {
      delete next[categoryId];
    }
    onSaveCategoryBudgets(next);
    setEditingLimitId(null);
    setLimitDraft('');
  };

  const handleRemoveLimit = (categoryId: string) => {
    const next = { ...categoryLimits };
    delete next[categoryId];
    onSaveCategoryBudgets(next);
    if (editingLimitId === categoryId) setEditingLimitId(null);
  };

  const handleApplyTemplate = (template: BudgetTemplate) => {
    if (monthlyIncome <= 0) return;
    const built = buildBudgetFromTemplate(template, monthlyIncome, categories);
    if (built.amount <= 0) return;
    onApplyTemplate(template.id, built.amount, built.categoryLimits);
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
                  title={`${getCategoryDisplayName(slice.category, t, lang)} · ${slice.pct.toFixed(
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
                  <motion.span
                    whileHover={{ scale: 1.12, rotate: -3 }}
                    whileTap={{ scale: 0.92 }}
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${slice.style.iconBg} ${slice.style.iconText} flex items-center justify-center shrink-0`}
                  >
                    <CategoryIcon
                      name={slice.category?.icon ?? 'sparkles'}
                      className="w-3.5 h-3.5"
                    />
                  </motion.span>
                  <span className="font-semibold text-slate-700 truncate">
                    {getCategoryDisplayName(slice.category, t, lang)}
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

      {/* Per-category budgets */}
      <div className="mt-5 pt-4 border-t border-white/70 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-slate-700">{t.categoryBudgetsTitle}</h4>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              {t.categoryBudgetsSubtitle}
            </p>
          </div>
          {availableCategories.length > 0 && !addingLimit && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.94 }}
              onClick={openAddLimit}
              className="neu-btn px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-600 flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.setCategoryBudget}</span>
            </motion.button>
          )}
        </div>

        {budgetRows.length === 0 && !addingLimit && (
          <p className="text-[11px] text-slate-400">{t.noCategoryBudgets}</p>
        )}

        {budgetRows.length > 0 && (
          <div className="space-y-3">
            {budgetRows.map((row) => (
              <div key={row.categoryId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <motion.span
                      whileHover={{ scale: 1.12, rotate: -3 }}
                      whileTap={{ scale: 0.92 }}
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${row.style.iconBg} ${row.style.iconText} flex items-center justify-center shrink-0`}
                    >
                      <CategoryIcon name={row.category.icon} className="w-3.5 h-3.5" />
                    </motion.span>
                    <span className="font-semibold text-slate-700 truncate">
                      {getCategoryDisplayName(row.category, t, lang)}
                    </span>
                  </div>

                  {editingLimitId === row.categoryId ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={limitDraft}
                        onChange={(e) => setLimitDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveLimit(row.categoryId);
                          }
                        }}
                        className="w-24 neu-inset rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                      />
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleSaveLimit(row.categoryId)}
                        aria-label={t.saveBudget}
                        className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setEditingLimitId(null)}
                        aria-label={t.cancel}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-white/70 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 shrink-0 tabular-nums">
                      <span className="text-[11px] font-bold text-slate-800">
                        {money(row.spent)}
                      </span>
                      <span className="text-[11px] text-slate-400">/ {money(row.limit)}</span>
                      <button
                        type="button"
                        onClick={() => startEditLimit(row.categoryId, row.limit)}
                        aria-label={t.editBudget}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLimit(row.categoryId)}
                        aria-label={t.clearCategoryBudget}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/70 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="neu-inset h-2.5 rounded-full overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(row.pct, 2)}%` }}
                    transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                    className={`h-full rounded-full transition-colors duration-700 ${
                      row.warm
                        ? 'bg-gradient-to-r from-amber-300 to-amber-500'
                        : 'bg-gradient-to-r from-emerald-400 to-teal-500'
                    }`}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-medium">
                  <span className={row.warm ? 'text-amber-700' : 'text-slate-500'}>
                    {row.pct.toFixed(0)}% {t.budgetProgress}
                  </span>
                  <span className={row.warm ? 'text-amber-700' : 'text-slate-500'}>
                    {row.spent > row.limit
                      ? t.budgetOver
                      : `${t.budgetRemaining}: ${money(row.limit - row.spent)}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence initial={false}>
          {addingLimit && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="overflow-hidden"
            >
              <div className="neu-inset rounded-2xl p-3 space-y-2">
                <select
                  value={newLimitCategoryId}
                  onChange={(e) => setNewLimitCategoryId(e.target.value)}
                  className="w-full neu-btn rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {getCategoryDisplayName(cat, t, lang)}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={newLimitDraft}
                    onChange={(e) => setNewLimitDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddLimit();
                      }
                    }}
                    placeholder={t.categoryBudgetLabel}
                    className="flex-1 neu-btn rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={handleAddLimit}
                    disabled={!newLimitCategoryId}
                    className="neu-btn-primary px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {t.save}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setAddingLimit(false)}
                    aria-label={t.cancel}
                    className="p-2 rounded-xl text-slate-500 hover:bg-white/70 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Budget Templates drawer/card */}
      <div className="mt-5 pt-4 border-t border-white/70">
        <button
          type="button"
          onClick={() => setTemplatesOpen((open) => !open)}
          aria-expanded={templatesOpen}
          className="w-full flex items-center justify-between gap-3 rounded-2xl neu-inset px-3.5 py-2.5 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-100 to-sky-100 text-violet-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold text-slate-700">
                {t.budgetTemplatesTitle}
              </span>
              <span
                className="block text-[11px] text-slate-500"
                style={lang === 'my' ? { lineHeight: 1.9 } : undefined}
              >
                {t.budgetTemplatesSubtitle}
              </span>
            </span>
          </span>
          <motion.span
            animate={{ rotate: templatesOpen ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="text-slate-400 shrink-0"
          >
            <ChevronDown className="w-4 h-4" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {templatesOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-2.5">
                {BUDGET_TEMPLATES.map((template) => {
                  const disabled = monthlyIncome <= 0;
                  const built = disabled
                    ? null
                    : buildBudgetFromTemplate(template, monthlyIncome, categories);
                  return (
                    <motion.div
                      key={template.id}
                      whileHover={{ scale: disabled ? 1 : 1.01 }}
                      className="rounded-2xl neu-btn p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-xs font-bold text-slate-800">
                          {t[template.titleKey]}
                        </div>
                        <div
                          className="text-[11px] text-slate-500 leading-snug"
                          style={lang === 'my' ? { lineHeight: 1.9 } : undefined}
                        >
                          {t[template.descKey]}
                        </div>
                        {built && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {template.allocations.map((alloc) => (
                              <span
                                key={alloc.bucket}
                                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/70 text-slate-600 tabular-nums"
                              >
                                {alloc.pct}% · {money(Math.round((monthlyIncome * alloc.pct) / 100))}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{ scale: disabled ? 1 : 1.04 }}
                        whileTap={{ scale: disabled ? 1 : 0.94 }}
                        disabled={disabled}
                        onClick={() => handleApplyTemplate(template)}
                        className="neu-btn-primary px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {t.applyBudgetTemplate}
                      </motion.button>
                    </motion.div>
                  );
                })}
                {monthlyIncome <= 0 && (
                  <p className="text-[11px] text-amber-700/90 font-medium leading-snug">
                    {t.templateIncomeHint}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
