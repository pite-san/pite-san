import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  AccentTone,
  CategoryIconName,
  CategoryKind,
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
  t,
  onSaveCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [icon, setIcon] = useState<CategoryIconName>('utensils');
  const [accent, setAccent] = useState<AccentTone>('amber');

  const startNew = () => {
    setEditingId(null);
    setName('');
    setKind('expense');
    setIcon('sparkles');
    setAccent('sky');
  };

  const startEdit = (cat: TransactionCategory) => {
    setEditingId(cat.id);
    setName(getCategoryDisplayName(cat, t));
    setKind(cat.kind);
    setIcon(cat.icon);
    setAccent(cat.accent);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    onSaveCategory({
      id: editingId ?? undefined,
      name: trimmed,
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
                {t.accountNameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.categoryNamePlaceholder}
                className="w-full neu-inset rounded-xl px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300/70"
              />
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
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.iconLabel}
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {CATEGORY_ICONS.map((iconName) => {
                const active = icon === iconName;
                return (
                  <motion.button
                    key={iconName}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={`h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
                      active ? 'bg-slate-800 text-white shadow-xs' : 'neu-btn text-slate-600'
                    }`}
                  >
                    <CategoryIcon name={iconName} className="w-4 h-4" />
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Accent Picker + Save */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              {ACCENT_LIST.map((tone) => {
                const active = accent === tone;
                return (
                  <motion.button
                    key={tone}
                    whileTap={{ scale: 0.88 }}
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
                  <span
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${style.iconBg} ${style.iconText} flex items-center justify-center shrink-0`}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                      {getCategoryDisplayName(cat, t)}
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
