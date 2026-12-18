import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  AccentTone,
  CategoryIconName,
  CategoryKind,
  Language,
  TransactionCategory,
} from '../../types/finance';
import { Translations } from '../../i18n/translations';
import { ACCENT_STYLES } from '../ui/AccountIcon';
import { CATEGORY_ICONS, CategoryIcon, getCategoryDisplayName } from '../ui/CategoryIcon';
import { GlassModal } from '../ui/GlassModal';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: TransactionCategory[];
  lang: Language;
  t: Translations;
  onSaveCategory: (category: Omit<TransactionCategory, 'id'> & { id?: string }) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const ACCENT_LIST: AccentTone[] = [
  'amber',
  'sky',
  'indigo',
  'emerald',
  'violet',
  'rose',
  'teal',
  'slate',
];

export function CategoryManagerModal({
  isOpen,
  onClose,
  categories,
  lang,
  t,
  onSaveCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [labelEn, setLabelEn] = useState('');
  const [labelMy, setLabelMy] = useState('');
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [icon, setIcon] = useState<CategoryIconName>('utensils');
  const [accent, setAccent] = useState<AccentTone>('amber');

  const startNew = () => {
    setEditingId(null);
    setLabelEn('');
    setLabelMy('');
    setKind('expense');
    setIcon('sparkles');
    setAccent('sky');
  };

  const startEdit = (cat: TransactionCategory) => {
    setEditingId(cat.id);
    setLabelEn(cat.labelEn ?? cat.name);
    setLabelMy(cat.labelMy ?? (cat.defaultKey ? t.defaultCategories[cat.defaultKey] : cat.name));
    setKind(cat.kind);
    setIcon(cat.icon);
    setAccent(cat.accent);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEn = labelEn.trim();
    const trimmedMy = labelMy.trim();
    if (!trimmedEn && !trimmedMy) return;

    const resolvedEn = trimmedEn || trimmedMy;
    const resolvedMy = trimmedMy || trimmedEn;

    onSaveCategory({
      id: editingId ?? undefined,
      name: resolvedEn,
      labelEn: resolvedEn,
      labelMy: resolvedMy,
      kind,
      icon,
      accent,
    });
    startNew();
  };

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={t.categoriesManagerTitle}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* Add / Edit Category Form */}
        <form onSubmit={handleSubmit} className="glass-neu rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {editingId ? t.editCategoryTitle : t.addCategoryTitle}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={startNew}
                className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
              >
                + {t.addCategoryTitle}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.categoryLabelEn}
              </label>
              <input
                type="text"
                value={labelEn}
                onChange={(e) => setLabelEn(e.target.value)}
                placeholder={t.categoryNamePlaceholder}
                className="w-full neu-inset rounded-xl px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.categoryLabelMy}
              </label>
              <input
                type="text"
                value={labelMy}
                onChange={(e) => setLabelMy(e.target.value)}
                placeholder="ဥပမာ - ကျန်းမာရေး"
                style={{ lineHeight: 1.9 }}
                className="w-full neu-inset rounded-xl px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.categoryKindLabel}
            </label>
            <div className="neu-inset p-1 rounded-xl grid grid-cols-3 gap-1">
              {(['expense', 'income', 'both'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                    kind === k ? 'bg-white shadow-xs text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {t.categoryKinds[k]}
                </button>
              ))}
            </div>
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.iconLabel}
            </label>
            <motion.div
              key={isOpen ? 'picker-open' : 'picker-closed'}
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.018 } },
              }}
              className="grid grid-cols-8 gap-1.5"
            >
              {CATEGORY_ICONS.map((iconName) => {
                const active = icon === iconName;
                return (
                  <motion.button
                    key={iconName}
                    variants={{
                      hidden: { opacity: 0, scale: 0.55, y: 4 },
                      visible: {
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        transition: { type: 'spring', stiffness: 480, damping: 20 },
                      },
                    }}
                    whileHover={{ scale: 1.12, rotate: -3 }}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    aria-label={iconName}
                    aria-pressed={active}
                    className={`h-9 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                      active ? 'bg-slate-800 text-white shadow-xs' : 'neu-btn text-slate-600'
                    }`}
                  >
                    <CategoryIcon name={iconName} className="w-4 h-4" />
                  </motion.button>
                );
              })}
            </motion.div>
          </div>

          {/* Accent Picker + Save */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              {ACCENT_LIST.map((tone) => {
                const active = accent === tone;
                return (
                  <motion.button
                    key={tone}
                    whileHover={{ scale: 1.12, rotate: -3 }}
                    whileTap={{ scale: 0.92 }}
                    type="button"
                    onClick={() => setAccent(tone)}
                    className={`w-8 h-8 rounded-full neu-btn flex items-center justify-center cursor-pointer ${
                      active ? 'ring-2 ring-offset-2 ring-slate-600' : ''
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full ${ACCENT_STYLES[tone].dot}`} />
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              type="submit"
              className="neu-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {editingId ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{editingId ? t.save : t.create}</span>
            </motion.button>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const style = ACCENT_STYLES[cat.accent] || ACCENT_STYLES.slate;
            return (
              <div
                key={cat.id}
                className="neu-btn rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <motion.span
                    whileHover={{ scale: 1.12, rotate: -3 }}
                    whileTap={{ scale: 0.92 }}
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${style.iconBg} ${style.iconText} flex items-center justify-center shrink-0`}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4" />
                  </motion.span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                      {getCategoryDisplayName(cat, t, lang)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {t.categoryKinds[cat.kind]}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-white/70 transition-colors cursor-pointer"
                    aria-label={t.editCategoryTitle}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === cat.id) startNew();
                        onDeleteCategory(cat.id);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer"
                      aria-label={t.deleteAccount}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </GlassModal>
  );
}
