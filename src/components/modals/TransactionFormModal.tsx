import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  HeartHandshake,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, convertCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { getAccountDisplayName } from '../../utils/accountHelpers';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';
import { GlassModal } from '../ui/GlassModal';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction: Transaction | null;
  defaultDate?: string | null;
  accounts: Account[];
  categories: TransactionCategory[];
  currency: CurrencyCode;
  recentAccountId?: string | null;
  frequentCategoryIds?: string[];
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
  recentAccountId,
  frequentCategoryIds,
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
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const currencyMeta = CURRENCIES[currency];

  const availableCategories = useMemo(() => {
    if (type === 'transfer') {
      return categories;
    }
    return categories.filter((c) => c.kind === type || c.kind === 'both');
  }, [categories, type]);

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
    }
  }, [isOpen, editingTransaction, defaultDate, currency, recentAccountId]);

  // Keep categoryId valid when switching between expense and income
  useEffect(() => {
    if (availableCategories.length === 0) return;
    if (!availableCategories.some((c) => c.id === categoryId)) {
      setCategoryId(availableCategories[0].id);
    }
  }, [availableCategories, categoryId]);

  const fromAcc = accounts.find((a) => a.id === accountId);
  const toAcc = accounts.find((a) => a.id === toAccountId);
  const involvesPartner =
    (type === 'transfer' && (fromAcc?.kind === 'partner' || toAcc?.kind === 'partner')) ||
    (type !== 'transfer' && fromAcc?.kind === 'partner');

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

    onSave({
      id: editingTransaction?.id,
      type,
      amount: parsed,
      currency,
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      categoryId: fallbackCategory,
      note: note.trim(),
      date: date || new Date().toISOString().slice(0, 10),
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
                    <span>{getCategoryDisplayName(cat, t)}</span>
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
              {accounts.map((acc) => (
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
                      {getCategoryDisplayName(cat, t)}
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
