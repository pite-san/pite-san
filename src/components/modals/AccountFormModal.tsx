import { FormEvent, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, HeartHandshake, Trash2, Wallet } from 'lucide-react';
import {
  AccentTone,
  Account,
  AccountCategory,
  AccountIconName,
  AccountKind,
  CurrencyCode,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { CURRENCIES } from '../../utils/currency';
import { parseAmountInput } from '../../utils/parseAmount';
import { getAccountBalanceInCurrency, getAccountDisplayName } from '../../utils/accountHelpers';
import { ACCOUNT_ICONS, ACCENT_STYLES, AccountIcon } from '../ui/AccountIcon';
import { ContactAvatarPicker } from '../ui/ContactAvatar';
import { GlassModal } from '../ui/GlassModal';

interface AccountFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAccount: Account | null;
  initialKind?: AccountKind;
  currency: CurrencyCode;
  t: Translations;
  onSave: (payload: {
    id?: string;
    name: string;
    kind: AccountKind;
    category: AccountCategory;
    icon: AccountIconName;
    accent: AccentTone;
    balanceInActiveCurrency: number;
    balanceChanged: boolean;
    note: string;
    partnerRelation: string;
    phone: string;
    avatar?: string;
  }) => void;
  onDelete?: (accountId: string) => void;
}

const ACCENT_LIST: AccentTone[] = ['slate', 'sky', 'emerald', 'amber', 'violet', 'rose'];
const STANDARD_CATEGORIES: AccountCategory[] = ['cash', 'bank', 'ewallet', 'savings'];

export function AccountFormModal({
  isOpen,
  onClose,
  editingAccount,
  initialKind = 'standard',
  currency,
  t,
  onSave,
  onDelete,
}: AccountFormModalProps) {
  const [kind, setKind] = useState<AccountKind>(initialKind);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AccountCategory>('cash');
  const [icon, setIcon] = useState<AccountIconName>('wallet');
  const [accent, setAccent] = useState<AccentTone>('sky');
  const [amountInput, setAmountInput] = useState('0');
  const [partnerDirection, setPartnerDirection] = useState<'lent' | 'owed' | 'even'>('lent');
  const [note, setNote] = useState('');
  const [partnerRelation, setPartnerRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [initialFormattedAmount, setInitialFormattedAmount] = useState('');
  const [initialDirection, setInitialDirection] = useState<'lent' | 'owed' | 'even'>('even');

  const currencyMeta = CURRENCIES[currency];

  useEffect(() => {
    if (!isOpen) return;
    setConfirmDelete(false);

    if (editingAccount) {
      setKind(editingAccount.kind);
      setName(getAccountDisplayName(editingAccount, t));
      setCategory(editingAccount.category);
      setIcon(editingAccount.icon);
      setAccent(editingAccount.accent);
      setNote(editingAccount.note ?? '');
      setPartnerRelation(editingAccount.partnerRelation ?? '');
      setPhone(editingAccount.phone ?? '');
      setAvatar(editingAccount.avatar ?? '');

      const currentBalance = getAccountBalanceInCurrency(editingAccount, currency);
      const decimals = currencyMeta.decimals;
      const absRounded =
        decimals === 0 ? Math.round(Math.abs(currentBalance)) : Number(Math.abs(currentBalance).toFixed(2));
      const strVal = String(absRounded);
      const dir: 'lent' | 'owed' | 'even' =
        currentBalance > 0.01 ? 'lent' : currentBalance < -0.01 ? 'owed' : 'even';

      setAmountInput(strVal);
      setPartnerDirection(dir);
      setInitialFormattedAmount(strVal);
      setInitialDirection(dir);
    } else {
      setKind(initialKind);
      setName('');
      setCategory(initialKind === 'partner' ? 'partner' : 'cash');
      setIcon(initialKind === 'partner' ? 'heart-handshake' : 'wallet');
      setAccent(initialKind === 'partner' ? 'rose' : 'sky');
      setAmountInput('');
      setPartnerDirection('lent');
      setNote('');
      setPartnerRelation('');
      setPhone('');
      setAvatar('');
      setInitialFormattedAmount('');
      setInitialDirection('lent');
    }
  }, [isOpen, editingAccount, initialKind, currency]);

  const handleKindSwitch = (nextKind: AccountKind) => {
    setKind(nextKind);
    if (nextKind === 'partner') {
      setCategory('partner');
      if (!editingAccount) {
        setIcon('heart-handshake');
        setAccent('rose');
      }
    } else {
      if (category === 'partner') setCategory('cash');
      if (!editingAccount) {
        setIcon('wallet');
        setAccent('sky');
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const parsed = parseAmountInput(amountInput);
    const absAmount = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;

    let signedBalance = absAmount;
    if (kind === 'partner') {
      if (partnerDirection === 'even' || absAmount === 0) {
        signedBalance = 0;
      } else if (partnerDirection === 'owed') {
        signedBalance = -absAmount;
      } else {
        signedBalance = absAmount;
      }
    }

    const balanceChanged =
      !editingAccount ||
      amountInput !== initialFormattedAmount ||
      (kind === 'partner' && partnerDirection !== initialDirection);

    onSave({
      id: editingAccount?.id,
      name: trimmedName,
      kind,
      category: kind === 'partner' ? 'partner' : category,
      icon,
      accent,
      balanceInActiveCurrency: signedBalance,
      balanceChanged,
      note: note.trim(),
      partnerRelation: partnerRelation.trim(),
      phone: phone.trim(),
      avatar: kind === 'partner' && avatar ? avatar : undefined,
    });
    onClose();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingAccount
          ? t.editAccount
          : kind === 'partner'
          ? t.addPartner
          : t.addAccount
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Account Kind Switcher (Only for new accounts so existing ledger doesn't corrupt) */}
        {!editingAccount && (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">
              {t.accountTypeLabel}
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleKindSwitch('standard')}
                className={`p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                  kind === 'standard'
                    ? 'bg-white/90 border-sky-300 shadow-sm'
                    : 'neu-inset border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                  <Wallet className="w-4 h-4 text-sky-600" />
                  <span>{t.standardAccountLabel}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  {t.standardAccountDesc}
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleKindSwitch('partner')}
                className={`p-3 rounded-2xl text-left transition-all cursor-pointer border ${
                  kind === 'partner'
                    ? 'bg-white/90 border-rose-300 shadow-sm'
                    : 'neu-inset border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                  <HeartHandshake className="w-4 h-4 text-rose-600" />
                  <span>{t.partnerAccountLabel}</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                  {t.partnerAccountDesc}
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.accountNameLabel}
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              kind === 'partner' ? t.partnerNamePlaceholder : t.accountNamePlaceholder
            }
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        {/* Contact Avatar Picker */}
        {kind === 'partner' && (
          <div className="glass-neu rounded-2xl p-3.5">
            <ContactAvatarPicker name={name} value={avatar} onChange={setAvatar} t={t} />
          </div>
        )}

        {/* Category OR Partner Relation */}
        {kind === 'standard' ? (
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.categoryLabel}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STANDARD_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'neu-btn text-slate-600'
                    }`}
                  >
                    {t.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.partnerRelationLabel}
              </label>
              <input
                type="text"
                value={partnerRelation}
                onChange={(e) => setPartnerRelation(e.target.value)}
                placeholder={t.partnerRelationPlaceholder}
                className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300/70"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t.partnerPhoneLabel}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.partnerPhonePlaceholder}
                className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-300/70"
              />
            </div>
          </div>
        )}

        {/* Balance */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {kind === 'partner' ? t.partnerInitialLabel : t.balanceLabel} ({currencyMeta.code})
          </label>

          {kind === 'partner' && (
            <div className="grid grid-cols-3 gap-2 mb-2.5">
              {(
                [
                  { key: 'lent', label: t.partnerDirectionLent, activeClass: 'bg-emerald-600 text-white' },
                  { key: 'owed', label: t.partnerDirectionOwed, activeClass: 'bg-rose-600 text-white' },
                  { key: 'even', label: t.partnerDirectionEven, activeClass: 'bg-slate-700 text-white' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setPartnerDirection(opt.key);
                    if (opt.key === 'even') setAmountInput('0');
                  }}
                  className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                    partnerDirection === opt.key ? opt.activeClass : 'neu-btn text-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
              {currencyMeta.symbol}
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              disabled={kind === 'partner' && partnerDirection === 'even'}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="0"
              className="w-full neu-inset rounded-2xl pl-11 pr-4 py-2.5 text-sm font-bold text-slate-800 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70 disabled:opacity-50"
            />
          </div>
          {kind === 'partner' && (
            <p className="text-[11px] text-slate-500 mt-1">{t.partnerInitialHint}</p>
          )}
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.iconLabel}
          </label>
          <div className="grid grid-cols-6 gap-2">
            {ACCOUNT_ICONS.map((item) => {
              const active = icon === item.name;
              return (
                <motion.button
                  key={item.name}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => setIcon(item.name)}
                  className={`h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'neu-btn text-slate-600'
                  }`}
                >
                  <AccountIcon name={item.name} className="w-4 h-4" />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Accent Tone Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.accentLabel}
          </label>
          <div className="flex items-center gap-3">
            {ACCENT_LIST.map((tone) => {
              const active = accent === tone;
              const toneStyle = ACCENT_STYLES[tone];
              return (
                <motion.button
                  key={tone}
                  whileTap={{ scale: 0.88 }}
                  type="button"
                  onClick={() => setAccent(tone)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                    active ? 'ring-2 ring-offset-2 ring-slate-600 scale-105' : ''
                  } neu-btn`}
                >
                  <span className={`w-4 h-4 rounded-full ${toneStyle.dot}`} />
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {t.noteLabel}
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.notePlaceholder}
            className="w-full neu-inset rounded-2xl px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {editingAccount && onDelete ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => {
                if (!confirmDelete) {
                  setConfirmDelete(true);
                } else {
                  onDelete(editingAccount.id);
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
              <span>{editingAccount ? t.save : t.create}</span>
            </motion.button>
          </div>
        </div>
      </form>
    </GlassModal>
  );
}
