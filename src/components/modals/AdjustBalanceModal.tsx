import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { Account, CurrencyCode } from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, formatCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { getAccountBalanceInCurrency, getAccountDisplayName } from '../../utils/accountHelpers';
import { GlassModal } from '../ui/GlassModal';

interface AdjustBalanceModalProps {
  account: Account | null;
  onClose: () => void;
  currency: CurrencyCode;
  t: Translations;
  onApply: (accountId: string, newBalanceInActiveCurrency: number) => void;
}

type AdjustMode = 'deposit' | 'withdraw' | 'exact';

export function AdjustBalanceModal({
  account,
  onClose,
  currency,
  t,
  onApply,
}: AdjustBalanceModalProps) {
  const [mode, setMode] = useState<AdjustMode>('deposit');
  const [amountInput, setAmountInput] = useState('');

  useEffect(() => {
    if (!account) return;
    setMode('deposit');
    setAmountInput('');
  }, [account]);

  if (!account) {
    return (
      <GlassModal isOpen={false} onClose={onClose} title="">
        <div />
      </GlassModal>
    );
  }

  const currencyMeta = CURRENCIES[currency];
  const currentBalance = getAccountBalanceInCurrency(account, currency);
  const parsed = parseAmountInput(amountInput);
  const delta = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;

  const previewBalance =
    mode === 'deposit'
      ? currentBalance + delta
      : mode === 'withdraw'
      ? currentBalance - delta
      : delta;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode !== 'exact' && delta === 0) {
      onClose();
      return;
    }
    onApply(account.id, previewBalance);
    onClose();
  };

  return (
    <GlassModal
      isOpen={Boolean(account)}
      onClose={onClose}
      title={`${t.adjustBalanceTitle} · ${getAccountDisplayName(account, t)}`}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Mode Switcher */}
        <div className="neu-inset p-1 rounded-2xl grid grid-cols-3 gap-1">
          {(
            [
              { key: 'deposit', label: t.deposit, icon: Plus },
              { key: 'withdraw', label: t.withdraw, icon: Minus },
              { key: 'exact', label: t.setExact, icon: SlidersHorizontal },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setMode(item.key)}
                className={`relative py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active ? 'text-slate-800' : 'text-slate-500'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adjust-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white/90 shadow-sm border border-white"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.amountLabel} ({currencyMeta.code})
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
              {currencyMeta.symbol}
            </span>
            <input
              type="number"
              autoFocus
              inputMode="decimal"
              step="any"
              min="0"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="0"
              className="w-full neu-inset rounded-2xl pl-11 pr-4 py-3 text-lg font-bold text-slate-800 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>
        </div>

        {/* Preview Strip */}
        <div className="neu-inset rounded-2xl p-3.5 flex items-center justify-between text-xs sm:text-sm">
          <span className="text-slate-500 font-medium">{t.balanceLabel}</span>
          <div className="font-bold text-slate-800 tabular-nums flex items-center gap-2">
            <span className="text-slate-400 line-through text-xs">
              {formatCurrency(currentBalance, currency)}
            </span>
            <span>→</span>
            <span className={previewBalance < 0 ? 'text-rose-600' : 'text-emerald-700'}>
              {formatCurrency(previewBalance, currency)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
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
            <span>{t.save}</span>
          </motion.button>
        </div>
      </form>
    </GlassModal>
  );
}
