import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BookOpen,
  Pencil,
  PlusCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { Account, CurrencyCode, Language } from '../types/finance';
import { Translations } from '../i18n/translations';
import {
  formatShortDate,
  getAccountBalanceInCurrency,
  getAccountDisplayName,
} from '../utils/accountHelpers';
import { ACCENT_STYLES, AccountIcon } from './ui/AccountIcon';
import { ContactAvatar } from './ui/ContactAvatar';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface AccountCardProps {
  account: Account;
  currency: CurrencyCode;
  lang: Language;
  privacyMode: boolean;
  t: Translations;
  onEdit: (account: Account) => void;
  onAdjust: (account: Account) => void;
  onOpenLedger: (account: Account) => void;
}

export function AccountCard({
  account,
  currency,
  lang,
  privacyMode,
  t,
  onEdit,
  onAdjust,
  onOpenLedger,
}: AccountCardProps) {
  const accent = ACCENT_STYLES[account.accent] || ACCENT_STYLES.slate;
  const displayName = getAccountDisplayName(account, t);
  const balance = getAccountBalanceInCurrency(account, currency);
  const isPartner = account.kind === 'partner';

  const partnerStatus =
    balance > 0.01 ? 'owes_you' : balance < -0.01 ? 'you_owe' : 'settled';

  const latestEntry =
    isPartner && account.partnerEntries && account.partnerEntries.length > 0
      ? account.partnerEntries[account.partnerEntries.length - 1]
      : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={{ y: -4, scale: 1.012 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 380, damping: 19, mass: 0.72 }}
      onClick={() => {
        if (isPartner) {
          onOpenLedger(account);
        } else {
          onAdjust(account);
        }
      }}
      className="glass-neu rounded-3xl p-5 flex flex-col justify-between gap-4 cursor-pointer group"
    >
      {/* Top Row: Icon + Name + Category + Edit Button */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          {isPartner ? (
            <ContactAvatar name={displayName} avatar={account.avatar} size="lg" />
          ) : (
            <div
              className={`neu-icon-well w-12 h-12 rounded-2xl bg-gradient-to-br ${accent.iconBg} ${accent.iconText} flex items-center justify-center shrink-0`}
            >
              <AccountIcon name={account.icon} className="w-5 h-5" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">
                {displayName}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${accent.pillBg}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                {t.categories[account.category]}
              </span>
              {isPartner && account.partnerRelation && (
                <span className="text-[11px] font-medium text-slate-500 truncate">
                  · {account.partnerRelation}
                </span>
              )}
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          type="button"
          aria-label={t.editAccount}
          onClick={(e) => {
            e.stopPropagation();
            onEdit(account);
          }}
          className="neu-btn w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 shrink-0 cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Balance & Status */}
      <div className="py-1">
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div
            className={`text-2xl sm:text-[26px] font-bold tracking-tight ${
              isPartner
                ? partnerStatus === 'owes_you'
                  ? 'text-emerald-700'
                  : partnerStatus === 'you_owe'
                  ? 'text-rose-700'
                  : 'text-slate-600'
                : 'text-slate-800'
            }`}
          >
            {privacyMode ? (
              <span className="tabular-nums">{'••••••'}</span>
            ) : (
              <AnimatedNumber
                value={isPartner ? Math.abs(balance) : balance}
                currency={currency}
              />
            )}
          </div>

          {isPartner && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                partnerStatus === 'owes_you'
                  ? 'bg-emerald-50/85 text-emerald-700 border-emerald-200/80'
                  : partnerStatus === 'you_owe'
                  ? 'bg-rose-50/85 text-rose-700 border-rose-200/80'
                  : 'bg-slate-100/80 text-slate-600 border-slate-200/80'
              }`}
            >
              {partnerStatus === 'owes_you'
                ? t.owesYouBadge
                : partnerStatus === 'you_owe'
                ? t.youOweBadge
                : t.settledBadge}
            </span>
          )}
        </div>

        {isPartner && latestEntry ? (
          <p className="text-xs text-slate-500 mt-1.5 truncate">
            {t.entryTypeShort[latestEntry.type]} · {latestEntry.note || formatShortDate(latestEntry.date, lang)}
          </p>
        ) : (
          <p className="text-xs text-slate-500 mt-1.5 truncate">
            {account.note || (isPartner ? t.sharedPoolHint : formatShortDate(account.updatedAt, lang))}
          </p>
        )}
      </div>

      {/* Bottom Action Strip */}
      <div className="flex items-center gap-2 pt-1">
        {isPartner ? (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenLedger(account);
              }}
              className="neu-btn flex-1 py-2 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-sky-600" />
              <span>{t.recordActivity}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenLedger(account);
              }}
              className="neu-btn py-2 px-3 rounded-2xl text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{account.partnerEntries?.length ?? 0}</span>
            </motion.button>
          </>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAdjust(account);
            }}
            className="neu-btn w-full py-2 px-3 rounded-2xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
            <span>{t.quickAdjust}</span>
            <ArrowLeftRight className="w-3 h-3 text-slate-400 ml-0.5" />
          </motion.button>
        )}
      </div>
    </motion.article>
  );
}
