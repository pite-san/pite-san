import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  Split,
  Trash2,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  PartnerEntryType,
  PartnerLedgerEntry,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, convertCurrency, formatCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import {
  formatShortDate,
  getAccountBalanceInCurrency,
  getAccountDisplayName,
} from '../../utils/accountHelpers';
import { ACCENT_STYLES, AccountIcon } from '../ui/AccountIcon';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { GlassModal } from '../ui/GlassModal';

interface PartnerLedgerModalProps {
  partner: Account | null;
  standardAccounts: Account[];
  onClose: () => void;
  currency: CurrencyCode;
  lang: Language;
  t: Translations;
  onAddEntry: (
    partnerId: string,
    entry: Omit<PartnerLedgerEntry, 'id'>,
    linkedAccountDelta?: { accountId: string; deltaInEntryCurrency: number }
  ) => void;
  onDeleteEntry: (partnerId: string, entryId: string) => void;
}

const ENTRY_TYPES: {
  type: PartnerEntryType;
  sign: 1 | -1;
  isSplit?: boolean;
}[] = [
  { type: 'lent', sign: 1 },
  { type: 'borrowed', sign: -1 },
  { type: 'shared_you_paid', sign: 1, isSplit: true },
  { type: 'shared_they_paid', sign: -1, isSplit: true },
  { type: 'repayment_received', sign: -1 },
  { type: 'repayment_sent', sign: 1 },
];

export function PartnerLedgerModal({
  partner,
  standardAccounts,
  onClose,
  currency,
  lang,
  t,
  onAddEntry,
  onDeleteEntry,
}: PartnerLedgerModalProps) {
  const [composerOpen, setComposerOpen] = useState(true);
  const [entryType, setEntryType] = useState<PartnerEntryType>('lent');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const [linkedAccountId, setLinkedAccountId] = useState<string>('');

  useEffect(() => {
    if (!partner) return;
    setEntryType('lent');
    setAmountInput('');
    setNoteInput('');
    setDateInput(new Date().toISOString().slice(0, 10));
    setLinkedAccountId('');
    setComposerOpen(true);
  }, [partner?.id]);

  if (!partner) {
    return (
      <GlassModal isOpen={false} onClose={onClose} title="">
        <div />
      </GlassModal>
    );
  }

  const accent = ACCENT_STYLES[partner.accent] || ACCENT_STYLES.rose;
  const currencyMeta = CURRENCIES[currency];
  const currentBalance = getAccountBalanceInCurrency(partner, currency);
  const partnerStatus =
    currentBalance > 0.01 ? 'owes_you' : currentBalance < -0.01 ? 'you_owe' : 'settled';

  const selectedMeta = ENTRY_TYPES.find((item) => item.type === entryType) || ENTRY_TYPES[0];
  const parsedAmount = parseAmountInput(amountInput);
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const computedNetDelta = selectedMeta.isSplit
    ? (validAmount / 2) * selectedMeta.sign
    : validAmount * selectedMeta.sign;

  const canLinkAccount = entryType !== 'shared_they_paid';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validAmount <= 0) return;

    let linkedDelta: { accountId: string; deltaInEntryCurrency: number } | undefined;
    if (canLinkAccount && linkedAccountId) {
      let accountDelta = 0;
      if (entryType === 'lent') accountDelta = -validAmount;
      if (entryType === 'borrowed') accountDelta = validAmount;
      if (entryType === 'shared_you_paid') accountDelta = -validAmount;
      if (entryType === 'repayment_received') accountDelta = validAmount;
      if (entryType === 'repayment_sent') accountDelta = -validAmount;

      if (accountDelta !== 0) {
        linkedDelta = { accountId: linkedAccountId, deltaInEntryCurrency: accountDelta };
      }
    }

    onAddEntry(
      partner.id,
      {
        type: entryType,
        netDelta: computedNetDelta,
        totalAmount: selectedMeta.isSplit ? validAmount : undefined,
        currency,
        note: noteInput.trim() || t.entryTypes[entryType],
        date: dateInput || new Date().toISOString().slice(0, 10),
        linkedAccountId: linkedDelta?.accountId,
      },
      linkedDelta
    );

    setAmountInput('');
    setNoteInput('');
  };

  const handleSettleUp = () => {
    if (Math.abs(currentBalance) < 0.01) return;
    const settleType: PartnerEntryType =
      currentBalance > 0 ? 'repayment_received' : 'repayment_sent';
    onAddEntry(partner.id, {
      type: settleType,
      netDelta: -currentBalance,
      currency,
      note: t.settleUp,
      date: new Date().toISOString().slice(0, 10),
    });
  };

  const entries = [...(partner.partnerEntries ?? [])].reverse();

  return (
    <GlassModal
      isOpen={Boolean(partner)}
      onClose={onClose}
      title={partner.name}
      subtitle={partner.partnerRelation || t.partnerLedgerTitle}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* Partner Balance Banner */}
        <div className="neu-inset rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`neu-icon-well w-12 h-12 rounded-2xl bg-gradient-to-br ${accent.iconBg} ${accent.iconText} flex items-center justify-center shrink-0`}
            >
              <AccountIcon name={partner.icon} className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {partnerStatus === 'owes_you'
                  ? t.owesYouBadge
                  : partnerStatus === 'you_owe'
                  ? t.youOweBadge
                  : t.settledBadge}
              </div>
              <div
                className={`text-2xl font-bold tracking-tight ${
                  partnerStatus === 'owes_you'
                    ? 'text-emerald-700'
                    : partnerStatus === 'you_owe'
                    ? 'text-rose-700'
                    : 'text-slate-700'
                }`}
              >
                <AnimatedNumber value={Math.abs(currentBalance)} currency={currency} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {partnerStatus !== 'settled' && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleSettleUp}
                className="neu-btn px-3.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.settleUp}</span>
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className="neu-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.recordActivity}</span>
            </motion.button>
          </div>
        </div>

        {/* Record Shared / Lent / Owed Entry Form */}
        <AnimatePresence initial={false}>
          {composerOpen && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onSubmit={handleSubmit}
              className="overflow-hidden"
            >
              <div className="glass-neu rounded-2xl p-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-2">
                    {t.entryTypeLabel}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {ENTRY_TYPES.map((item) => {
                      const active = entryType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setEntryType(item.type)}
                          className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-semibold text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-slate-800 text-white shadow-sm'
                              : 'neu-btn text-slate-600'
                          }`}
                        >
                          {t.entryTypes[item.type]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {selectedMeta.isSplit ? t.fullBillAmountLabel : t.amountLabel} ({currencyMeta.code})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                        {currencyMeta.symbol}
                      </span>
                      <input
                        type="number"
                        required
                        min="0.01"
                        inputMode="decimal"
                        step="any"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder="0"
                        className="w-full neu-inset rounded-xl pl-10 pr-3 py-2 text-sm font-bold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.entryDateLabel}
                    </label>
                    <input
                      type="date"
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="w-full neu-inset rounded-xl px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                    />
                  </div>
                </div>

                {selectedMeta.isSplit && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-50/75 border border-sky-200/70 text-xs text-sky-800">
                    <span className="flex items-center gap-1.5">
                      <Split className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.splitNoteHint}</span>
                    </span>
                    {validAmount > 0 && (
                      <span className="font-bold tabular-nums shrink-0">
                        {formatCurrency(computedNetDelta, currency, { showPlus: true })}
                      </span>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.noteLabel}
                    </label>
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder={t.notePlaceholder}
                      className="w-full neu-inset rounded-xl px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                    />
                  </div>

                  {canLinkAccount && standardAccounts.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t.linkAccountLabel}
                      </label>
                      <select
                        value={linkedAccountId}
                        onChange={(e) => setLinkedAccountId(e.target.value)}
                        className="w-full neu-inset rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                      >
                        <option value="">{t.noLinkedAccount}</option>
                        {standardAccounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {getAccountDisplayName(acc, t)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.recordActivity}</span>
                  </motion.button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Shared Ledger History */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            {t.partnerLedgerTitle} ({entries.length})
          </h3>

          {entries.length === 0 ? (
            <div className="neu-inset rounded-2xl p-6 text-center text-xs sm:text-sm text-slate-500">
              {t.noLedgerEntries}
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {entries.map((entry) => {
                const convertedDelta = convertCurrency(entry.netDelta, entry.currency, currency);
                const positive = convertedDelta >= 0;
                return (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="neu-btn rounded-2xl p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          positive
                            ? 'bg-emerald-100/80 text-emerald-700'
                            : 'bg-rose-100/80 text-rose-700'
                        }`}
                      >
                        {positive ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                          {entry.note}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span>{t.entryTypeShort[entry.type]}</span>
                          <span>·</span>
                          <span>{formatShortDate(entry.date, lang)}</span>
                          {entry.totalAmount !== undefined && (
                            <>
                              <span>·</span>
                              <span className="tabular-nums">
                                ({formatCurrency(
                                  convertCurrency(entry.totalAmount, entry.currency, currency),
                                  currency
                                )})
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-bold tabular-nums ${
                          positive ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {formatCurrency(convertedDelta, currency, { showPlus: true })}
                      </span>
                      <button
                        type="button"
                        aria-label={t.deleteAccount}
                        onClick={() => onDeleteEntry(partner.id, entry.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </GlassModal>
  );
}
