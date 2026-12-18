import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Landmark,
  MessageCircle,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  Language,
  SplitBill,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { convertCurrency, formatCurrency } from '../../utils/currency';
import { formatShortDate, getAccountDisplayName } from '../../utils/accountHelpers';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import { ContactAvatar } from '../ui/ContactAvatar';

interface SplitBillsViewProps {
  bills: SplitBill[];
  accounts: Account[];
  currency: CurrencyCode;
  lang: Language;
  t: Translations;
  onCreateBill: () => void;
  onEditBill: (bill: SplitBill) => void;
  onDeleteBill: (billId: string) => void;
  onOpenVoucher: (bill: SplitBill, participantId?: string) => void;
  onOpenPaymentSettings: () => void;
  onMarkParticipantPaid: (
    billId: string,
    participantId: string,
    receivingAccountId: string
  ) => void;
}

export function SplitBillsView({
  bills,
  accounts,
  currency,
  lang,
  t,
  onCreateBill,
  onEditBill,
  onDeleteBill,
  onOpenVoucher,
  onOpenPaymentSettings,
  onMarkParticipantPaid,
}: SplitBillsViewProps) {
  const standardAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'standard'),
    [accounts]
  );

  // Inline payment confirmation state: "<billId>:<participantId>"
  const [payingKey, setPayingKey] = useState<string | null>(null);
  const [receivingAccId, setReceivingAccId] = useState<string>(
    standardAccounts[0]?.id ?? ''
  );

  const summary = useMemo(() => {
    let unpaidTotal = 0;
    let collectedTotal = 0;
    for (const bill of bills) {
      for (const p of bill.participants) {
        if (p.isMe) continue;
        const share = convertCurrency(p.shareAmount, bill.currency, currency);
        if (p.paid) collectedTotal += share;
        else unpaidTotal += share;
      }
    }
    return { unpaidTotal, collectedTotal };
  }, [bills, currency]);

  const sortedBills = useMemo(
    () =>
      [...bills].sort((a, b) =>
        a.date !== b.date
          ? b.date.localeCompare(a.date)
          : b.createdAt.localeCompare(a.createdAt)
      ),
    [bills]
  );

  return (
    <div className="space-y-6">
      {/* Header + Transfer Details & New Bill CTA */}
      <section className="glass-neu rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">
              {t.splitBillsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {t.splitBillsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOpenPaymentSettings}
              className="neu-btn px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Landmark className="w-4 h-4 text-sky-600" />
              <span>{t.paymentSettings}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onCreateBill}
              className="neu-btn-primary px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newSplitBill}</span>
            </motion.button>
          </div>
        </div>

        {/* Unpaid & Collected Summary Wells */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="neu-inset rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{t.unpaidTotalLabel}</span>
            </div>
            <div className="text-lg sm:text-xl font-bold text-amber-700">
              <AnimatedNumber value={summary.unpaidTotal} currency={currency} />
            </div>
          </div>

          <div className="neu-inset rounded-2xl p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{t.collectedTotalLabel}</span>
            </div>
            <div className="text-lg sm:text-xl font-bold text-emerald-700">
              <AnimatedNumber value={summary.collectedTotal} currency={currency} />
            </div>
          </div>
        </div>
      </section>

      {/* Split Bills List */}
      {sortedBills.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-neu rounded-3xl p-10 text-center"
        >
          <div className="neu-icon-well w-12 h-12 rounded-2xl mx-auto flex items-center justify-center text-slate-400 mb-3">
            <Receipt className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-700">
            {t.emptySplitBillsTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t.emptySplitBillsSubtitle}
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {sortedBills.map((bill) => {
              const paidByAcc = accounts.find((a) => a.id === bill.paidByAccountId);
              const paidByName = paidByAcc ? getAccountDisplayName(paidByAcc, t) : '—';
              const totalConverted = convertCurrency(
                bill.totalAmount,
                bill.currency,
                currency
              );

              return (
                <motion.article
                  key={bill.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  whileHover={{ y: -3, scale: 1.008 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 370, damping: 19, mass: 0.72 }}
                  className="glass-neu rounded-3xl p-5 flex flex-col justify-between gap-4"
                >
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="neu-icon-well w-11 h-11 rounded-2xl flex items-center justify-center text-sky-700 shrink-0">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-800 truncate">
                          {bill.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          <span>{formatShortDate(bill.date, lang)}</span>
                          <span>·</span>
                          <span>
                            {t.voucherPaidByPrefix}:{' '}
                            <strong className="text-slate-700">{paidByName}</strong>
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                            <Users className="w-3 h-3" />
                            {bill.splitMode === 'equal' ? t.splitEqual : t.splitByItem}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {t.billTotalLabel}
                      </div>
                      <div className="text-base sm:text-lg font-bold text-slate-800 tabular-nums">
                        {formatCurrency(totalConverted, currency)}
                      </div>
                    </div>
                  </div>

                  {/* Compact Itemized Breakdown */}
                  <div className="neu-inset rounded-2xl p-3 space-y-1.5">
                    {bill.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-slate-600 truncate">{item.name}</span>
                        <span className="font-semibold text-slate-700 tabular-nums shrink-0">
                          {formatCurrency(
                            convertCurrency(item.price, bill.currency, currency),
                            currency
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Participant Debt Tracking Rows */}
                  <div className="space-y-2">
                    {bill.participants.map((p) => {
                      const shareConverted = convertCurrency(
                        p.shareAmount,
                        bill.currency,
                        currency
                      );
                      const rowKey = `${bill.id}:${p.id}`;
                      const isConfirming = payingKey === rowKey;
                      const receivedAcc = p.receivedAccountId
                        ? accounts.find((a) => a.id === p.receivedAccountId)
                        : undefined;

                      return (
                        <div
                          key={p.id}
                          className="neu-btn rounded-2xl p-2.5 sm:px-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <ContactAvatar
                                name={p.isMe ? t.meLabel : p.name}
                                avatar={p.avatar}
                                size="sm"
                                static
                              />
                              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                                {p.isMe ? t.meLabel : p.name}
                              </span>
                              {!p.isMe && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    p.paid
                                      ? 'bg-emerald-100/80 text-emerald-700'
                                      : 'bg-amber-100/80 text-amber-800'
                                  }`}
                                >
                                  {p.paid ? t.paidBadge : t.unpaidBadge}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs sm:text-sm font-bold text-slate-800 tabular-nums">
                                {formatCurrency(shareConverted, currency)}
                              </span>

                              {!p.isMe && !p.paid && (
                                <>
                                  <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    type="button"
                                    title={t.sendViaWhatsapp}
                                    onClick={() => onOpenVoucher(bill, p.id)}
                                    className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center cursor-pointer transition-colors"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </motion.button>

                                  <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.94 }}
                                    type="button"
                                    onClick={() => {
                                      if (isConfirming) {
                                        setPayingKey(null);
                                      } else {
                                        setReceivingAccId(
                                          bill.paidByAccountId ||
                                            standardAccounts[0]?.id ||
                                            ''
                                        );
                                        setPayingKey(rowKey);
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded-xl bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                                  >
                                    {t.markAsPaid}
                                  </motion.button>
                                </>
                              )}
                            </div>
                          </div>

                          {p.paid && receivedAcc && (
                            <div className="text-[11px] text-emerald-700 font-medium">
                              {t.paidIntoPrefix}: {getAccountDisplayName(receivedAcc, t)}
                            </div>
                          )}

                          {/* Inline Receiving Account Selector */}
                          <AnimatePresence>
                            {isConfirming && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-2 overflow-hidden"
                              >
                                <select
                                  value={receivingAccId}
                                  onChange={(e) => setReceivingAccId(e.target.value)}
                                  aria-label={t.receivedIntoLabel}
                                  className="flex-1 min-w-[140px] neu-inset rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
                                >
                                  {standardAccounts.map((acc) => (
                                    <option key={acc.id} value={acc.id}>
                                      {t.receivedIntoLabel}: {getAccountDisplayName(acc, t)}
                                    </option>
                                  ))}
                                </select>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  type="button"
                                  onClick={() => {
                                    if (!receivingAccId) return;
                                    onMarkParticipantPaid(bill.id, p.id, receivingAccId);
                                    setPayingKey(null);
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>{t.confirmPaymentBtn}</span>
                                </motion.button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      type="button"
                      onClick={() => onOpenVoucher(bill)}
                      className="flex-1 py-2.5 px-3 rounded-2xl text-xs font-semibold text-white bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t.openVoucher}</span>
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => onEditBill(bill)}
                      className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => onDeleteBill(bill.id)}
                      className="neu-btn py-2.5 px-3 rounded-2xl text-xs font-semibold text-slate-400 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                      aria-label={t.deleteAccount}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
