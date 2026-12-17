import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Landmark, Sparkles } from 'lucide-react';
import { CurrencyCode, CurrencyTotals } from '../types/finance';
import { Translations } from '../i18n/translations';
import { CURRENCIES } from '../utils/currency';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface SummaryHeroProps {
  currency: CurrencyCode;
  groups: CurrencyTotals[];
  privacyMode: boolean;
  t: Translations;
}

const MASK = '••••••';

export function SummaryHero({ currency, groups, privacyMode, t }: SummaryHeroProps) {
  const primary =
    groups.find((group) => group.currency === currency) ??
    groups[0] ?? {
      currency,
      liquidTotal: 0,
      owedToYou: 0,
      youOwe: 0,
      netWorth: 0,
    };
  const multiCurrency = groups.length > 1;

  const amount = (value: number, options?: { showPlus?: boolean }) =>
    privacyMode ? (
      <span className="tabular-nums">{MASK}</span>
    ) : (
      <AnimatedNumber value={value} currency={primary.currency} {...options} />
    );

  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -2, scale: 1.004 }}
      transition={{ type: 'spring', stiffness: 340, damping: 20, mass: 0.75 }}
      className="glass-neu rounded-3xl p-5 sm:p-7 mb-7 relative overflow-hidden"
    >
      {/* Subtle decorative frosted aura */}
      <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-sky-200/30 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 left-12 w-56 h-56 rounded-full bg-emerald-200/25 blur-2xl" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Net Worth Primary Counter */}
        <div className="lg:max-w-[300px]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/65 border border-white/80 text-xs font-semibold text-slate-600 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>{t.netWorth}</span>
          </div>

          {multiCurrency ? (
            <>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800 leading-tight">
                {groups.length} {t.currenciesLabel}
              </div>
              <p className="text-xs text-slate-500 mt-1.5 max-w-[280px]">
                {t.multiCurrencyNote}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-3">
                {groups.map((group) => (
                  <span
                    key={group.currency}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/70 border border-white/80 text-[11px] font-bold text-slate-700"
                  >
                    <span>{CURRENCIES[group.currency].flag}</span>
                    <span>{group.currency}</span>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-800 leading-tight">
                {amount(primary.netWorth)}
              </div>
              <p className="text-xs text-slate-500 mt-1.5">{t.currencyRatesNote}</p>
            </>
          )}
        </div>

        {multiCurrency ? (
          /* One clean row per currency — never summed together */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full lg:max-w-[560px]">
            {groups.map((group) => (
              <div key={group.currency} className="neu-inset rounded-2xl p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <span>{CURRENCIES[group.currency].flag}</span>
                    <span>{group.currency}</span>
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {t.netWorth}
                  </span>
                </div>
                <div className="text-base sm:text-lg font-bold text-slate-800 mt-1 tabular-nums">
                  {privacyMode ? (
                    MASK
                  ) : (
                    <AnimatedNumber value={group.netWorth} currency={group.currency} />
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5 mt-2 text-[10px]">
                  <div>
                    <div className="font-medium text-slate-400">{t.liquidShort}</div>
                    <div className="font-semibold text-slate-700 tabular-nums truncate">
                      {privacyMode ? MASK : <AnimatedNumber value={group.liquidTotal} currency={group.currency} />}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-slate-400">{t.owedShort}</div>
                    <div className="font-semibold text-emerald-700 tabular-nums truncate">
                      {privacyMode ? MASK : <AnimatedNumber value={group.owedToYou} currency={group.currency} />}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-slate-400">{t.oweShort}</div>
                    <div className="font-semibold text-rose-700 tabular-nums truncate">
                      {privacyMode ? MASK : <AnimatedNumber value={group.youOwe} currency={group.currency} />}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 3 Tactile Breakdown Wells */
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full lg:w-auto lg:min-w-[520px]">
            {/* Liquid Accounts */}
            <div className="neu-inset rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-white/80 flex items-center justify-center text-sky-600 shadow-2xs">
                  <Landmark className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{t.liquidTotal}</span>
              </div>
              <div className="text-base sm:text-lg font-bold text-slate-800">
                {amount(primary.liquidTotal)}
              </div>
            </div>

            {/* Owed to You */}
            <div className="neu-inset rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shadow-2xs">
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{t.owedToYou}</span>
              </div>
              <div className="text-base sm:text-lg font-bold text-emerald-700">
                {amount(primary.owedToYou)}
              </div>
            </div>

            {/* You Owe */}
            <div className="neu-inset rounded-2xl p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
                <span className="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 shadow-2xs">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">{t.youOwe}</span>
              </div>
              <div className="text-base sm:text-lg font-bold text-rose-700">
                {amount(primary.youOwe)}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
