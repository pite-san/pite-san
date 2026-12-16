import {
  Banknote,
  Coins,
  CreditCard,
  Globe,
  HeartHandshake,
  Landmark,
  PiggyBank,
  Smartphone,
  Sparkles,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { AccentTone, AccountIconName } from '../../types/finance';

export const ACCOUNT_ICONS: { name: AccountIconName; label: string }[] = [
  { name: 'wallet', label: 'Wallet' },
  { name: 'banknote', label: 'Cash' },
  { name: 'landmark', label: 'Bank' },
  { name: 'smartphone', label: 'Mobile' },
  { name: 'credit-card', label: 'Card' },
  { name: 'piggy-bank', label: 'Savings' },
  { name: 'coins', label: 'Coins' },
  { name: 'heart-handshake', label: 'Partner' },
  { name: 'user', label: 'Person' },
  { name: 'users', label: 'Group' },
  { name: 'sparkles', label: 'Goal' },
  { name: 'globe', label: 'Global' },
];

export const ACCENT_STYLES: Record<
  AccentTone,
  {
    iconBg: string;
    iconText: string;
    ring: string;
    pillBg: string;
    dot: string;
    barBg: string;
    hex: string;
  }
> = {
  slate: {
    iconBg: 'from-slate-100/90 to-slate-200/80',
    iconText: 'text-slate-700',
    ring: 'ring-slate-300/70',
    pillBg: 'bg-slate-200/70 text-slate-700',
    dot: 'bg-slate-500',
    barBg: 'bg-slate-500',
    hex: '#64748b',
  },
  sky: {
    iconBg: 'from-sky-50/90 to-sky-100/80',
    iconText: 'text-sky-700',
    ring: 'ring-sky-300/70',
    pillBg: 'bg-sky-100/80 text-sky-800',
    dot: 'bg-sky-500',
    barBg: 'bg-sky-500',
    hex: '#0ea5e9',
  },
  emerald: {
    iconBg: 'from-emerald-50/90 to-emerald-100/80',
    iconText: 'text-emerald-700',
    ring: 'ring-emerald-300/70',
    pillBg: 'bg-emerald-100/80 text-emerald-800',
    dot: 'bg-emerald-500',
    barBg: 'bg-emerald-500',
    hex: '#10b981',
  },
  amber: {
    iconBg: 'from-amber-50/90 to-amber-100/80',
    iconText: 'text-amber-700',
    ring: 'ring-amber-300/70',
    pillBg: 'bg-amber-100/80 text-amber-800',
    dot: 'bg-amber-500',
    barBg: 'bg-amber-500',
    hex: '#f59e0b',
  },
  violet: {
    iconBg: 'from-violet-50/90 to-violet-100/80',
    iconText: 'text-violet-700',
    ring: 'ring-violet-300/70',
    pillBg: 'bg-violet-100/80 text-violet-800',
    dot: 'bg-violet-500',
    barBg: 'bg-violet-500',
    hex: '#8b5cf6',
  },
  rose: {
    iconBg: 'from-rose-50/90 to-rose-100/80',
    iconText: 'text-rose-700',
    ring: 'ring-rose-300/70',
    pillBg: 'bg-rose-100/80 text-rose-800',
    dot: 'bg-rose-500',
    barBg: 'bg-rose-500',
    hex: '#f43f5e',
  },
  teal: {
    iconBg: 'from-teal-50/90 to-teal-100/80',
    iconText: 'text-teal-700',
    ring: 'ring-teal-300/70',
    pillBg: 'bg-teal-100/80 text-teal-800',
    dot: 'bg-teal-500',
    barBg: 'bg-teal-500',
    hex: '#14b8a6',
  },
  indigo: {
    iconBg: 'from-indigo-50/90 to-indigo-100/80',
    iconText: 'text-indigo-700',
    ring: 'ring-indigo-300/70',
    pillBg: 'bg-indigo-100/80 text-indigo-800',
    dot: 'bg-indigo-500',
    barBg: 'bg-indigo-500',
    hex: '#6366f1',
  },
};

export function AccountIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: AccountIconName;
  className?: string;
}) {
  switch (name) {
    case 'banknote':
      return <Banknote className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'credit-card':
      return <CreditCard className={className} />;
    case 'piggy-bank':
      return <PiggyBank className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'heart-handshake':
      return <HeartHandshake className={className} />;
    case 'user':
      return <User className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'wallet':
    default:
      return <Wallet className={className} />;
  }
}
