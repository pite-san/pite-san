import { z } from 'zod';
import { normalizeColorMode, normalizeThemeId } from '../utils/preferences';

export const languageSchema = z.enum(['en', 'my']);
export const currencySchema = z.enum(['IDR', 'MMK', 'USD', 'EUR', 'THB']);
export const themeSchema = z.enum(['alabaster', 'obsidian', 'gold', 'mint']);
export const colorModeSchema = z.enum(['light', 'dark']);
export const accountKindSchema = z.enum(['standard', 'partner']);
export const accountCategorySchema = z.enum(['cash', 'bank', 'ewallet', 'savings', 'partner']);
export const accountIconSchema = z.enum([
  'wallet',
  'banknote',
  'landmark',
  'smartphone',
  'credit-card',
  'piggy-bank',
  'coins',
  'user',
  'users',
  'heart-handshake',
  'sparkles',
  'globe',
]);
export const categoryIconSchema = z.enum([
  'utensils',
  'car',
  'home',
  'graduation-cap',
  'shopping-bag',
  'gift',
  'coffee',
  'heart-pulse',
  'zap',
  'plane',
  'briefcase',
  'gamepad-2',
  'repeat',
  'sparkles',
  'shopping-cart',
  'fuel',
  'wifi',
  'smartphone',
  'stethoscope',
  'pill',
  'dumbbell',
  'book-open',
  'shirt',
  'paw-print',
  'film',
  'music',
  'piggy-bank',
  'trending-up',
  'hand-heart',
  'laptop',
  'banknote',
  'award',
]);
export const accentToneSchema = z.enum([
  'slate',
  'sky',
  'emerald',
  'amber',
  'violet',
  'rose',
  'teal',
  'indigo',
]);
export const partnerEntryTypeSchema = z.enum([
  'lent',
  'borrowed',
  'shared_you_paid',
  'shared_they_paid',
  'repayment_received',
  'repayment_sent',
  'adjustment',
]);
export const transactionTypeSchema = z.enum(['expense', 'income', 'transfer']);
export const categoryKindSchema = z.enum(['expense', 'income', 'both']);
export const defaultCategoryKeySchema = z.enum([
  'food',
  'transport',
  'rent',
  'salary',
  'shopping',
  'gifts',
  'coffee',
  'freelance',
]);
export const splitModeSchema = z.enum(['equal', 'itemized']);

const finiteNumber = z.number().finite();
const nonNegativeNumber = z.number().finite().nonnegative();
const nonEmptyString = z.string().min(1);
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const themeInputSchema = z.preprocess(
  (value) => {
    const normalized = normalizeThemeId(value);
    return normalized ?? value;
  },
  z
    .enum(['alabaster', 'obsidian', 'gold', 'mint', 'light', 'dark', 'kyat-gold', 'mint-frost'])
    .transform((value) => normalizeThemeId(value)!)
);

export const colorModeInputSchema = z.preprocess(
  (value) => {
    return normalizeColorMode(value) ?? value;
  },
  z.enum(['light', 'dark'])
);

export const partnerLedgerEntrySchema = z
  .object({
    id: nonEmptyString,
    type: partnerEntryTypeSchema,
    netDelta: finiteNumber,
    totalAmount: finiteNumber.optional(),
    currency: currencySchema,
    note: z.string(),
    date: nonEmptyString,
    linkedAccountId: z.string().optional(),
    linkedTransactionId: z.string().optional(),
  })
  .passthrough();

export const accountSchema = z
  .object({
    id: nonEmptyString,
    name: z.string(),
    defaultNameKey: z.enum(['cash', 'bank']).optional(),
    kind: accountKindSchema,
    category: accountCategorySchema,
    icon: accountIconSchema,
    accent: accentToneSchema,
    balance: finiteNumber,
    currency: currencySchema,
    note: z.string().optional(),
    partnerRelation: z.string().optional(),
    phone: z.string().optional(),
    avatar: z.string().optional(),
    partnerEntries: z.array(partnerLedgerEntrySchema).optional(),
    updatedAt: nonEmptyString,
  })
  .passthrough();

export const transactionSchema = z
  .object({
    id: nonEmptyString,
    type: transactionTypeSchema,
    amount: z.number().finite().positive(),
    currency: currencySchema,
    accountId: nonEmptyString,
    toAccountId: z.string().optional(),
    categoryId: nonEmptyString,
    note: z.string(),
    date: dateString,
    createdAt: nonEmptyString,
    isGift: z.boolean().optional(),
    personName: z.string().optional(),
    personAvatar: z.string().optional(),
  })
  .passthrough();

export const categorySchema = z
  .object({
    id: nonEmptyString,
    name: nonEmptyString,
    labelEn: z.string().optional(),
    labelMy: z.string().optional(),
    defaultKey: defaultCategoryKeySchema.optional(),
    kind: categoryKindSchema,
    icon: categoryIconSchema,
    accent: accentToneSchema,
  })
  .passthrough();

export const paymentDetailsSchema = z
  .object({
    bankName: z.string(),
    accountNumber: z.string(),
    accountName: z.string(),
    ewalletNote: z.string(),
  })
  .passthrough();

export const monthlyBudgetSchema = z
  .object({
    amount: z.number().finite().positive(),
    currency: currencySchema,
    categoryLimits: z.record(z.string(), z.number().finite().nonnegative()).optional(),
    templateId: z.enum(['balanced', 'student', 'saver']).optional(),
  })
  .passthrough();

export const splitBillItemSchema = z
  .object({
    id: nonEmptyString,
    name: z.string(),
    price: nonNegativeNumber,
    assignedParticipantIds: z.array(z.string()),
  })
  .passthrough();

export const splitParticipantSchema = z
  .object({
    id: nonEmptyString,
    name: z.string(),
    phone: z.string().optional(),
    isMe: z.boolean().optional(),
    avatar: z.string().optional(),
    partnerAccountId: z.string().optional(),
    shareAmount: nonNegativeNumber,
    paid: z.boolean(),
    paidAt: z.string().optional(),
    receivedAccountId: z.string().optional(),
    repaymentTransactionId: z.string().optional(),
  })
  .passthrough();

export const splitBillSchema = z
  .object({
    id: nonEmptyString,
    title: z.string(),
    date: dateString,
    currency: currencySchema,
    paidByAccountId: nonEmptyString,
    splitMode: splitModeSchema,
    items: z.array(splitBillItemSchema),
    participants: z.array(splitParticipantSchema),
    totalAmount: nonNegativeNumber,
    expenseTransactionId: z.string().optional(),
    syncedPartnerShares: z.boolean().optional(),
    createdAt: nonEmptyString,
  })
  .passthrough();

export const profileSchema = z
  .object({
    username: z.string(),
    phone: z.string(),
    email: z.string(),
  })
  .passthrough();

/** Tolerant profile reader: invalid/missing fields fall back to empty strings. */
export const profileInputSchema = z
  .object({
    username: z.string().optional().catch(undefined),
    phone: z.string().optional().catch(undefined),
    email: z.string().optional().catch(undefined),
  })
  .passthrough();

export const preferencesSchema = z
  .object({
    lang: languageSchema,
    currency: currencySchema,
    soundEnabled: z.boolean(),
    hapticEnabled: z.boolean().optional(),
    dailyReminderEnabled: z.boolean(),
    dailyReminderTime: z.string(),
    paymentDetails: paymentDetailsSchema,
    theme: themeInputSchema.optional(),
    mode: colorModeSchema.optional(),
    monthlyBudget: monthlyBudgetSchema.nullable().optional(),
  })
  .passthrough();

/**
 * Tolerant schema for Firestore preference documents: legacy theme tokens are
 * normalized and malformed individual fields are dropped instead of rejecting
 * the whole document.
 */
export const cloudPreferencesSchema = z
  .object({
    lang: languageSchema.optional().catch(undefined),
    currency: currencySchema.optional().catch(undefined),
    soundEnabled: z.boolean().optional().catch(undefined),
    hapticEnabled: z.boolean().optional().catch(undefined),
    dailyReminderEnabled: z.boolean().optional().catch(undefined),
    dailyReminderTime: z.string().optional().catch(undefined),
    paymentDetails: paymentDetailsSchema.optional().catch(undefined),
    theme: themeInputSchema.optional().catch(undefined),
    mode: colorModeInputSchema.optional().catch(undefined),
    monthlyBudget: monthlyBudgetSchema.nullable().optional().catch(undefined),
  })
  .passthrough();

export const workspacePayloadSchema = z
  .object({
    accounts: z.array(accountSchema).optional(),
    transactions: z.array(transactionSchema).optional(),
    categories: z.array(categorySchema).optional(),
    splitBills: z.array(splitBillSchema).optional(),
    preferences: preferencesSchema.optional(),
  })
  .passthrough();

export const backupSchema = z
  .object({
    app: nonEmptyString,
    version: nonEmptyString,
    exportedAt: nonEmptyString,
    accounts: z.array(accountSchema),
    transactions: z.array(transactionSchema),
    splitBills: z.array(splitBillSchema),
    categories: z.array(categorySchema),
    profile: profileSchema,
    preferences: preferencesSchema,
  })
  .passthrough();

export type BackupFile = z.infer<typeof backupSchema>;
export type WorkspacePayloadInput = z.infer<typeof workspacePayloadSchema>;
