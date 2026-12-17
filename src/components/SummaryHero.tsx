import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Landmark, Sparkles } from 'lucide-react';
import { CurrencyCode } from '../types/finance';
import { Translations } from '../i18n/translations';
import { AnimatedNumber } from './ui/AnimatedNumber';

interface SummaryHeroProps {
  currency: CurrencyCode;
  liquidTotal: number;
  owedToYou: number;
  youOwe: number;
  netWorth: number;
  t: Translations;
}

export function SummaryHero({
  currency,
  liquidTotal,
  owedToYou,
  youOwe,
  netWorth,
  t,
}: SummaryHeroProps) {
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
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/65 border border-white/80 text-xs font-semibold text-slate-600 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>{t.netWorth}</span>
          </div>

          <div className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-800 leading-tight">
            <AnimatedNumber value={netWorth} currency={currency} />
          </div>

          <p className="text-xs text-slate-500 mt-1.5">{t.currencyRatesNote}</p>
        </div>

        {/* 3 Tactile Breakdown Wells */}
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
              <AnimatedNumber value={liquidTotal} currency={currency} />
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
              <AnimatedNumber value={owedToYou} currency={currency} />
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
              <AnimatedNumber value={youOwe} currency={currency} />
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
