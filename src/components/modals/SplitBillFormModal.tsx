import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Plus,
  Split,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Account,
  CurrencyCode,
  SplitBill,
  SplitBillItem,
  SplitMode,
  SplitParticipant,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES, convertCurrency, formatCurrency } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { getAccountDisplayName } from '../../utils/accountHelpers';
import { computeParticipantShares } from '../../utils/splitBillUtils';
import { ContactAvatar, ContactAvatarPicker } from '../ui/ContactAvatar';
import { GlassModal } from '../ui/GlassModal';

interface SplitBillFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBill: SplitBill | null;
  accounts: Account[];
  currency: CurrencyCode;
  t: Translations;
  onSave: (
    bill: Omit<SplitBill, 'id' | 'createdAt'> & { id?: string },
    options: { recordOnPayingAccount: boolean }
  ) => void;
  onDelete?: (billId: string) => void;
}

interface DraftItem {
  id: string;
  name: string;
  priceInput: string;
  assignedParticipantIds: string[];
}

export function SplitBillFormModal({
  isOpen,
  onClose,
  editingBill,
  accounts,
  currency,
  t,
  onSave,
  onDelete,
}: SplitBillFormModalProps) {
  const standardAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'standard'),
    [accounts]
  );
  const partnerAccounts = useMemo(
    () => accounts.filter((a) => a.kind === 'partner'),
    [accounts]
  );

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [paidByAccountId, setPaidByAccountId] = useState('');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [items, setItems] = useState<DraftItem[]>([]);
  const [participants, setParticipants] = useState<SplitParticipant[]>([]);
  const [newPersonName, setNewPersonName] = useState('');
  const [newPersonPhone, setNewPersonPhone] = useState('');
  const [newPersonAvatar, setNewPersonAvatar] = useState('');
  const [recordExpense, setRecordExpense] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currencyMeta = CURRENCIES[currency];

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDelete(false);
    setNewPersonName('');
    setNewPersonPhone('');
    setNewPersonAvatar('');

    if (editingBill) {
      setTitle(editingBill.title);
      setDate(editingBill.date);
      setPaidByAccountId(
        editingBill.paidByAccountId || standardAccounts[0]?.id || ''
      );
      setSplitMode(editingBill.splitMode);
      setParticipants(
        editingBill.participants.map((p) => ({
          ...p,
          shareAmount: convertCurrency(p.shareAmount, editingBill.currency, currency),
        }))
      );
      setItems(
        editingBill.items.map((it) => {
          const converted = convertCurrency(it.price, editingBill.currency, currency);
          const rounded =
            currencyMeta.decimals === 0
              ? Math.round(converted)
              : Number(converted.toFixed(2));
          return {
            id: it.id,
            name: it.name,
            priceInput: String(rounded),
            assignedParticipantIds: [...it.assignedParticipantIds],
          };
        })
      );
      setRecordExpense(Boolean(editingBill.expenseTransactionId));
    } else {
      const defaultPayer =
        standardAccounts.find((a) => a.id === 'acc-bank') ?? standardAccounts[0];
      const meId = 'sp-me';
      const defaultParticipants: SplitParticipant[] = [
        {
          id: meId,
          name: t.meLabel,
          isMe: true,
          shareAmount: 0,
          paid: true,
        },
      ];
      if (partnerAccounts[0]) {
        defaultParticipants.push({
          id: `sp-${partnerAccounts[0].id}`,
          name: partnerAccounts[0].name,
          phone: partnerAccounts[0].phone,
          avatar: partnerAccounts[0].avatar,
          partnerAccountId: partnerAccounts[0].id,
          shareAmount: 0,
          paid: false,
        });
      }

      setTitle('');
      setDate(new Date().toISOString().slice(0, 10));
      setPaidByAccountId(defaultPayer?.id ?? '');
      setSplitMode('equal');
      setParticipants(defaultParticipants);
      setItems([
        {
          id: `sbi-${Date.now()}`,
          name: '',
          priceInput: '',
          assignedParticipantIds: defaultParticipants.map((p) => p.id),
        },
      ]);
      setRecordExpense(true);
    }
  }, [isOpen, editingBill, currency]);

  const parsedItems: SplitBillItem[] = useMemo(
    () =>
      items.map((it) => {
        const val = parseAmountInput(it.priceInput);
        return {
          id: it.id,
          name: it.name.trim() || t.itemNamePlaceholder,
          price: Number.isFinite(val) && val > 0 ? val : 0,
          assignedParticipantIds: it.assignedParticipantIds,
        };
      }),
    [items, t.itemNamePlaceholder]
  );

  const totalAmount = useMemo(
    () => parsedItems.reduce((sum, it) => sum + it.price, 0),
    [parsedItems]
  );

  const computedParticipants = useMemo(
    () => computeParticipantShares(parsedItems, participants, splitMode, currency),
    [parsedItems, participants, splitMode, currency]
  );

  const hasMe = participants.some((p) => p.isMe);
  const hasUnassignedItems =
    splitMode === 'itemized' &&
    items.some(
      (it) =>
        it.assignedParticipantIds.filter((id) =>
          participants.some((p) => p.id === id)
        ).length === 0
    );

  const toggleMe = () => {
    if (hasMe) {
      if (participants.length <= 1) return;
      const me = participants.find((p) => p.isMe);
      setParticipants((prev) => prev.filter((p) => !p.isMe));
      if (me) {
        setItems((prev) =>
          prev.map((it) => ({
            ...it,
            assignedParticipantIds: it.assignedParticipantIds.filter((id) => id !== me.id),
          }))
        );
      }
    } else {
      const meId = 'sp-me';
      setParticipants((prev) => [
        { id: meId, name: t.meLabel, isMe: true, shareAmount: 0, paid: true },
        ...prev,
      ]);
      setItems((prev) =>
        prev.map((it) => ({
          ...it,
          assignedParticipantIds: [...it.assignedParticipantIds, meId],
        }))
      );
    }
  };

  const togglePartnerParticipant = (partner: Account) => {
    const existing = participants.find((p) => p.partnerAccountId === partner.id);
    if (existing) {
      if (participants.length <= 1) return;
      setParticipants((prev) => prev.filter((p) => p.id !== existing.id));
      setItems((prev) =>
        prev.map((it) => ({
          ...it,
          assignedParticipantIds: it.assignedParticipantIds.filter(
            (id) => id !== existing.id
          ),
        }))
      );
    } else {
      const newId = `sp-${partner.id}-${Date.now().toString(36).slice(-4)}`;
      setParticipants((prev) => [
        ...prev,
        {
          id: newId,
          name: partner.name,
          phone: partner.phone,
          avatar: partner.avatar,
          partnerAccountId: partner.id,
          shareAmount: 0,
          paid: false,
        },
      ]);
      setItems((prev) =>
        prev.map((it) => ({
          ...it,
          assignedParticipantIds: [...it.assignedParticipantIds, newId],
        }))
      );
    }
  };

  const handleAddCustomPerson = () => {
    const trimmed = newPersonName.trim();
    if (!trimmed) return;
    const newId = `sp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setParticipants((prev) => [
      ...prev,
      {
        id: newId,
        name: trimmed,
        phone: newPersonPhone.trim() || undefined,
        avatar: newPersonAvatar || undefined,
        shareAmount: 0,
        paid: false,
      },
    ]);
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        assignedParticipantIds: [...it.assignedParticipantIds, newId],
      }))
    );
    setNewPersonName('');
    setNewPersonPhone('');
    setNewPersonAvatar('');
  };

  const handleRemoveParticipant = (id: string) => {
    if (participants.length <= 1) return;
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        assignedParticipantIds: it.assignedParticipantIds.filter((pid) => pid !== id),
      }))
    );
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `sbi-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: '',
        priceInput: '',
        assignedParticipantIds: participants.map((p) => p.id),
      },
    ]);
  };

  const toggleItemAssignee = (itemId: string, participantId: string) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const exists = it.assignedParticipantIds.includes(participantId);
        return {
          ...it,
          assignedParticipantIds: exists
            ? it.assignedParticipantIds.filter((id) => id !== participantId)
            : [...it.assignedParticipantIds, participantId],
        };
      })
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || totalAmount <= 0 || participants.length === 0) return;

    const validItems = parsedItems.filter((it) => it.price > 0);
    if (validItems.length === 0) return;

    const finalParticipants = computeParticipantShares(
      validItems,
      participants,
      splitMode,
      currency
    );

    onSave(
      {
        id: editingBill?.id,
        title: title.trim(),
        date: date || new Date().toISOString().slice(0, 10),
        currency,
        paidByAccountId,
        splitMode,
        items: validItems,
        participants: finalParticipants,
        totalAmount,
        expenseTransactionId: editingBill?.expenseTransactionId,
        syncedPartnerShares: editingBill?.syncedPartnerShares,
      },
      { recordOnPayingAccount: recordExpense }
    );
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBill ? t.editSplitBill : t.newSplitBill}
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Bill Title, Date, Paid By */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.billTitleLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.billTitlePlaceholder}
              className="w-full neu-inset rounded-2xl px-3.5 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.entryDateLabel}
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full neu-inset rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.paidByLabel}
            </label>
            <select
              value={paidByAccountId}
              onChange={(e) => setPaidByAccountId(e.target.value)}
              className="w-full neu-inset rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
            >
              {standardAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {getAccountDisplayName(acc, t)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Participants Section */}
        <div className="glass-neu rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-600" />
              <span>{t.participantsLabel}</span>
            </span>

            <button
              type="button"
              onClick={toggleMe}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                hasMe ? 'bg-slate-800 text-white shadow-xs' : 'neu-btn text-slate-600'
              }`}
            >
              {t.includeMeLabel}
            </button>
          </div>

          {/* Saved Partner Quick-Pick Chips */}
          {partnerAccounts.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">{t.addFromPartners}</span>
              {partnerAccounts.map((partner) => {
                const selected = participants.some(
                  (p) => p.partnerAccountId === partner.id
                );
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => togglePartnerParticipant(partner)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                      selected
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'neu-btn text-slate-600'
                    }`}
                  >
                    <ContactAvatar name={partner.name} avatar={partner.avatar} size="sm" static />
                    <span>{partner.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Add New Person + Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={newPersonName}
              onChange={(e) => setNewPersonName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomPerson();
                }
              }}
              placeholder={t.addPersonPlaceholder}
              className="sm:col-span-5 neu-inset rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <input
              type="tel"
              value={newPersonPhone}
              onChange={(e) => setNewPersonPhone(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomPerson();
                }
              }}
              placeholder={t.addPhonePlaceholder}
              className="sm:col-span-5 neu-inset rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
            />
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleAddCustomPerson}
              className="sm:col-span-2 neu-btn rounded-xl py-2 px-3 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t.addPersonBtn}</span>
            </motion.button>
          </div>

          {/* New person avatar picker */}
          <div className="rounded-2xl neu-inset p-3">
            <ContactAvatarPicker
              name={newPersonName}
              value={newPersonAvatar}
              onChange={setNewPersonAvatar}
              t={t}
            />
          </div>

          {/* Active Participants Summary Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {computedParticipants.map((p) => (
              <div
                key={p.id}
                className="neu-btn rounded-2xl px-3 py-1.5 flex items-center gap-2 text-xs"
              >
                <ContactAvatar
                  name={p.isMe ? t.meLabel : p.name}
                  avatar={p.avatar}
                  size="sm"
                  static
                />
                <span className="font-bold text-slate-800">
                  {p.isMe ? t.meLabel : p.name}
                </span>
                {p.phone && <span className="text-[10px] text-slate-400">{p.phone}</span>}
                <span className="font-bold text-sky-700 tabular-nums">
                  {formatCurrency(p.shareAmount, currency)}
                </span>
                {participants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(p.id)}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer ml-0.5"
                    aria-label="Remove participant"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Split Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">{t.splitModeLabel}</span>
          <div className="neu-inset p-1 rounded-2xl inline-flex items-center gap-1">
            {(
              [
                { key: 'equal', label: t.splitEqual, icon: Users },
                { key: 'itemized', label: t.splitByItem, icon: Split },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = splitMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSplitMode(opt.key)}
                  className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    active ? 'text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="split-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white/95 shadow-xs border border-white"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Itemized Costs List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-600">{t.itemsLabel}</label>
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addItem}</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="neu-inset rounded-2xl p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={item.name}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((it) =>
                          it.id === item.id ? { ...it, name: e.target.value } : it
                        )
                      )
                    }
                    placeholder={t.itemNamePlaceholder}
                    className="flex-1 bg-white/75 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                  />
                  <div className="relative w-32 sm:w-36 shrink-0">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">
                      {currencyMeta.symbol}
                    </span>
                    <input
                      type="number"
                      required
                      inputMode="decimal"
                      min="0"
                      step="any"
                      value={item.priceInput}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((it) =>
                            it.id === item.id ? { ...it, priceInput: e.target.value } : it
                          )
                        )
                      }
                      placeholder={t.itemPricePlaceholder}
                      className="w-full bg-white/75 rounded-xl pl-8 pr-2.5 py-2 text-xs sm:text-sm font-bold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-300/70"
                    />
                  </div>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => prev.filter((it) => it.id !== item.id))
                      }
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Per-item participant selector */}
                {splitMode === 'itemized' && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] text-slate-500 mr-1">{t.assignToLabel}</span>
                    {participants.map((p) => {
                      const assigned = item.assignedParticipantIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleItemAssignee(item.id, p.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                            assigned
                              ? 'bg-sky-600 text-white shadow-2xs'
                              : 'bg-white/60 text-slate-500 border border-white/80'
                          }`}
                        >
                          {p.isMe ? t.meLabel : p.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {hasUnassignedItems && (
            <p className="text-[11px] text-amber-700 bg-amber-50/80 px-3 py-1.5 rounded-xl">
              {t.unassignedWarning}
            </p>
          )}
        </div>

        {/* Record bill expense checkbox (for new bills) */}
        {!editingBill && (
          <label className="neu-btn rounded-2xl p-3 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={recordExpense}
              onChange={(e) => setRecordExpense(e.target.checked)}
              className="mt-0.5 rounded accent-slate-800 w-4 h-4 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-slate-800">
                {t.recordBillExpenseLabel}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {t.recordBillExpenseHint}
              </div>
            </div>
          </label>
        )}

        {/* Total Summary + Submit */}
        <div className="neu-inset rounded-2xl px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">{t.billTotalLabel}</span>
          <span className="text-lg font-bold text-slate-800 tabular-nums">
            {formatCurrency(totalAmount, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          {editingBill && onDelete ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                } else {
                  onDelete(editingBill.id);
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
              <span>{t.save}</span>
            </motion.button>
          </div>
        </div>
      </form>
    </GlassModal>
  );
}
