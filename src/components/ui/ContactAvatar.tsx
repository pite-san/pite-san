import { motion } from 'framer-motion';
import { Translations } from '../../i18n/translations';

export interface ContactAvatarOption {
  id: string;
  emoji: string;
  bg: string;
}

/**
 * 16 curated, minimalist avatar emojis for contacts / split bill participants
 * and gift senders. Combined with the soft pastel initials badge this gives a
 * friendly, personal feel without any image uploads.
 */
export const CONTACT_AVATARS: ContactAvatarOption[] = [
  { id: 'blossom', emoji: '🌸', bg: 'from-rose-100 to-pink-100' },
  { id: 'chick', emoji: '🐣', bg: 'from-amber-100 to-yellow-100' },
  { id: 'cat', emoji: '🐱', bg: 'from-orange-100 to-amber-100' },
  { id: 'puppy', emoji: '🐶', bg: 'from-stone-100 to-amber-100' },
  { id: 'fox', emoji: '🦊', bg: 'from-orange-100 to-rose-100' },
  { id: 'panda', emoji: '🐼', bg: 'from-slate-100 to-zinc-100' },
  { id: 'koala', emoji: '🐨', bg: 'from-sky-100 to-slate-100' },
  { id: 'butterfly', emoji: '🦋', bg: 'from-violet-100 to-sky-100' },
  { id: 'moon', emoji: '🌙', bg: 'from-indigo-100 to-violet-100' },
  { id: 'star', emoji: '⭐', bg: 'from-yellow-100 to-amber-100' },
  { id: 'clover', emoji: '🍀', bg: 'from-emerald-100 to-teal-100' },
  { id: 'rainbow', emoji: '🌈', bg: 'from-sky-100 to-rose-100' },
  { id: 'matcha', emoji: '🍵', bg: 'from-green-100 to-emerald-100' },
  { id: 'headphones', emoji: '🎧', bg: 'from-violet-100 to-fuchsia-100' },
  { id: 'plant', emoji: '🪴', bg: 'from-lime-100 to-emerald-100' },
  { id: 'teddy', emoji: '🧸', bg: 'from-amber-100 to-orange-100' },
];

const INITIALS_PALETTES = [
  'from-rose-200/90 to-pink-100 text-rose-700',
  'from-sky-200/90 to-cyan-100 text-sky-700',
  'from-emerald-200/90 to-teal-100 text-emerald-700',
  'from-amber-200/90 to-yellow-100 text-amber-800',
  'from-violet-200/90 to-purple-100 text-violet-700',
  'from-indigo-200/90 to-blue-100 text-indigo-700',
  'from-teal-200/90 to-emerald-100 text-teal-700',
  'from-orange-200/90 to-amber-100 text-orange-700',
];

function findAvatarOption(value?: string): ContactAvatarOption | undefined {
  if (!value) return undefined;
  return CONTACT_AVATARS.find((option) => option.id === value || option.emoji === value);
}

export function getContactInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function paletteForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return INITIALS_PALETTES[hash % INITIALS_PALETTES.length];
}

const SIZE_CLASSES = {
  xs: 'w-4 h-4 text-[8px]',
  sm: 'w-7 h-7 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-sm',
  xl: 'w-16 h-16 text-lg',
} as const;

interface ContactAvatarProps {
  name: string;
  avatar?: string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
  /** Disable the playful hover animation (e.g. inside dense lists). */
  static?: boolean;
}

export function ContactAvatar({
  name,
  avatar,
  size = 'md',
  className = '',
  static: isStatic = false,
}: ContactAvatarProps) {
  const option = findAvatarOption(avatar);
  const bgClass = option ? option.bg : paletteForName(name);
  const baseClass = `relative inline-flex items-center justify-center rounded-full bg-gradient-to-br ${bgClass} shadow-xs ring-1 ring-white/70 select-none shrink-0 ${SIZE_CLASSES[size]} ${className}`;

  const content = option ? (
    <span aria-hidden="true" className="leading-none">
      {option.emoji}
    </span>
  ) : (
    <span aria-hidden="true" className="font-extrabold tracking-tight leading-none">
      {getContactInitials(name)}
    </span>
  );

  if (isStatic) {
    return (
      <span className={baseClass} title={name}>
        {content}
      </span>
    );
  }

  return (
    <motion.span
      className={baseClass}
      title={name}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      whileHover={{ scale: 1.12, rotate: -3 }}
      whileTap={{ scale: 0.92 }}
    >
      {content}
    </motion.span>
  );
}

interface ContactAvatarPickerProps {
  name: string;
  value: string;
  onChange: (avatar: string) => void;
  t: Translations;
}

export function ContactAvatarPicker({ name, value, onChange, t }: ContactAvatarPickerProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="block text-xs font-semibold text-slate-600">{t.avatarLabel}</label>
        <span className="text-[10px] font-medium text-slate-400">{t.avatarHint}</span>
      </div>
      <div className="flex items-center gap-2.5 mb-2.5">
        <ContactAvatar name={name || '?'} avatar={value} size="lg" />
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => onChange('')}
          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
            !value ? 'bg-slate-800 text-white shadow-xs' : 'neu-btn text-slate-600'
          }`}
        >
          {t.avatarInitials}
        </motion.button>
      </div>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.025 } },
        }}
        className="grid grid-cols-8 gap-1.5"
      >
        {CONTACT_AVATARS.map((option) => {
          const active = value === option.id || value === option.emoji;
          return (
            <motion.button
              key={option.id}
              type="button"
              variants={{
                hidden: { opacity: 0, scale: 0.5, y: 6 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { type: 'spring', stiffness: 460, damping: 20 },
                },
              }}
              whileHover={{ scale: 1.12, rotate: -3 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => onChange(active ? '' : option.id)}
              aria-label={option.emoji}
              aria-pressed={active}
              className={`h-9 rounded-xl flex items-center justify-center text-base bg-gradient-to-br transition-all cursor-pointer ${option.bg} ${
                active ? 'ring-2 ring-slate-700 ring-offset-1 shadow-xs' : 'hover:shadow-xs'
              }`}
            >
              <span aria-hidden="true" className="leading-none">
                {option.emoji}
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
