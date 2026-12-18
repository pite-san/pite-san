import { BudgetTemplateId, TransactionCategory } from '../types/finance';

export type BudgetBucket = 'needs' | 'wants' | 'study' | 'fun' | 'savings';

export interface BudgetTemplateAllocation {
  bucket: BudgetBucket;
  pct: number;
}

export interface BudgetTemplate {
  id: BudgetTemplateId;
  titleKey:
    | 'budgetTemplateBalanced'
    | 'budgetTemplateStudent'
    | 'budgetTemplateSaver';
  descKey:
    | 'budgetTemplateBalancedDesc'
    | 'budgetTemplateStudentDesc'
    | 'budgetTemplateSaverDesc';
  allocations: BudgetTemplateAllocation[];
}

export const BUDGET_TEMPLATES: BudgetTemplate[] = [
  {
    id: 'balanced',
    titleKey: 'budgetTemplateBalanced',
    descKey: 'budgetTemplateBalancedDesc',
    allocations: [
      { bucket: 'needs', pct: 50 },
      { bucket: 'wants', pct: 30 },
      { bucket: 'savings', pct: 20 },
    ],
  },
  {
    id: 'student',
    titleKey: 'budgetTemplateStudent',
    descKey: 'budgetTemplateStudentDesc',
    allocations: [
      { bucket: 'needs', pct: 65 },
      { bucket: 'study', pct: 15 },
      { bucket: 'fun', pct: 10 },
      { bucket: 'savings', pct: 10 },
    ],
  },
  {
    id: 'saver',
    titleKey: 'budgetTemplateSaver',
    descKey: 'budgetTemplateSaverDesc',
    allocations: [
      { bucket: 'needs', pct: 45 },
      { bucket: 'wants', pct: 15 },
      { bucket: 'savings', pct: 40 },
    ],
  },
];

const STUDY_ICONS = new Set<string>([
  'graduation-cap',
  'book-open',
  'laptop',
  'briefcase',
  'car',
  'fuel',
  'plane',
  'smartphone',
  'wifi',
]);

const WANT_ICONS = new Set<string>([
  'shopping-bag',
  'shopping-cart',
  'coffee',
  'gamepad-2',
  'film',
  'music',
  'gift',
  'shirt',
  'sparkles',
  'award',
]);

const NEED_ICONS = new Set<string>([
  'utensils',
  'home',
  'stethoscope',
  'pill',
  'dumbbell',
  'wifi',
  'smartphone',
  'piggy-bank',
  'hand-heart',
]);

/** Rough, friendly bucket for a user category used to distribute template limits. */
export function classifyCategory(category: TransactionCategory): BudgetBucket {
  if (category.defaultKey === 'transport' || STUDY_ICONS.has(category.icon)) {
    return 'study';
  }
  if (
    category.defaultKey === 'shopping' ||
    category.defaultKey === 'coffee' ||
    WANT_ICONS.has(category.icon)
  ) {
    return 'wants';
  }
  if (
    category.defaultKey === 'food' ||
    category.defaultKey === 'rent' ||
    NEED_ICONS.has(category.icon)
  ) {
    return 'needs';
  }
  return 'needs';
}

export interface BuiltBudgetTemplate {
  /** Overall spending limit (income minus savings allocation). */
  amount: number;
  /** Per-category limits keyed by category ID. */
  categoryLimits: Record<string, number>;
}

/**
 * Turns a salary template into a concrete budget using the current month's
 * income. Savings allocations are kept out of the spending limit; the remaining
 * pool is split evenly across matching expense categories.
 */
export function buildBudgetFromTemplate(
  template: BudgetTemplate,
  income: number,
  categories: TransactionCategory[]
): BuiltBudgetTemplate {
  const categoryLimits: Record<string, number> = {};
  if (!Number.isFinite(income) || income <= 0) {
    return { amount: 0, categoryLimits };
  }

  const expenseCategories = categories.filter((cat) => cat.kind !== 'income');
  let spendablePct = 0;

  const bucketCategories = (bucket: BudgetBucket): TransactionCategory[] => {
    if (bucket === 'savings') return [];
    if (bucket === 'fun') {
      return expenseCategories.filter((cat) => classifyCategory(cat) === 'wants');
    }
    if (bucket === 'wants') {
      return expenseCategories.filter((cat) => classifyCategory(cat) === 'wants');
    }
    if (bucket === 'study') {
      return expenseCategories.filter((cat) => classifyCategory(cat) === 'study');
    }
    return expenseCategories.filter((cat) => {
      const bucketOf = classifyCategory(cat);
      return bucketOf === 'needs';
    });
  };

  for (const allocation of template.allocations) {
    if (allocation.bucket === 'savings') continue;
    spendablePct += allocation.pct;
    const pool = Math.round((income * allocation.pct) / 100);
    const matches = bucketCategories(allocation.bucket);
    if (matches.length === 0 || pool <= 0) continue;
    const share = Math.round(pool / matches.length);
    for (const cat of matches) {
      categoryLimits[cat.id] = (categoryLimits[cat.id] ?? 0) + share;
    }
  }

  return {
    amount: Math.round((income * spendablePct) / 100),
    categoryLimits,
  };
}
