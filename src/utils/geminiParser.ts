import {
  Account,
  CurrencyCode,
  Language,
  TransactionCategory,
  TransactionType,
} from '../types/finance';
import {
  SmartLogParseOptions,
  SmartLogParseResult,
  parseSmartLog,
} from './smartLogParser';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

interface GeminiCandidate {
  content?: {
    parts?: Array<{ text?: string }>;
  };
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
}

interface GeminiPayload {
  type?: unknown;
  amount?: unknown;
  currency?: unknown;
  category?: unknown;
  account?: unknown;
  date?: unknown;
  note?: unknown;
  personName?: unknown;
  isGift?: unknown;
}

const CURRENCY_CODES: CurrencyCode[] = ['IDR', 'MMK', 'USD', 'EUR', 'THB'];

function todayLocalString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function normalizeDateValue(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return fallback;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return fallback;
  }
  return value.trim();
}

function resolveAccountId(
  value: unknown,
  accounts: Account[],
  restrictToStandard: boolean
): string | null {
  if (typeof value !== 'string') return null;
  const needle = value.trim().toLowerCase();
  if (!needle) return null;
  const pool = restrictToStandard
    ? accounts.filter((account) => account.kind === 'standard')
    : accounts;
  const exactId = pool.find((account) => account.id.toLowerCase() === needle);
  if (exactId) return exactId.id;
  const exactName = pool.find((account) => account.name.trim().toLowerCase() === needle);
  if (exactName) return exactName.id;
  const partial = pool.find((account) => {
    const name = account.name.trim().toLowerCase();
    return name.length >= 2 && (name.includes(needle) || needle.includes(name));
  });
  return partial?.id ?? null;
}

function resolveCategoryId(
  value: unknown,
  categories: TransactionCategory[],
  type: TransactionType
): string | null {
  if (typeof value !== 'string') return null;
  const needle = value.trim().toLowerCase();
  if (!needle) return null;
  const compatible =
    type === 'transfer'
      ? categories
      : categories.filter((category) => category.kind === type || category.kind === 'both');
  const exactId = compatible.find((category) => category.id.toLowerCase() === needle);
  if (exactId) return exactId.id;
  const exactName = compatible.find((category) => category.name.trim().toLowerCase() === needle);
  if (exactName) return exactName.id;
  const partial = compatible.find((category) => {
    const name = category.name.trim().toLowerCase();
    return name.length >= 3 && (name.includes(needle) || needle.includes(name));
  });
  return partial?.id ?? null;
}

function mapGeminiPayload(
  payload: GeminiPayload,
  options: SmartLogParseOptions,
  offline: SmartLogParseResult
): SmartLogParseResult {
  const rawType = typeof payload.type === 'string' ? payload.type.toLowerCase() : '';
  const type: TransactionType =
    rawType === 'income' || rawType === 'transfer' || rawType === 'expense'
      ? rawType
      : offline.type;

  const parsedAmount =
    typeof payload.amount === 'number'
      ? payload.amount
      : typeof payload.amount === 'string'
        ? Number(payload.amount)
        : NaN;
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? Math.round(parsedAmount * 100) / 100
      : offline.amount;

  const isGift =
    payload.isGift === true ||
    (type === 'income' && offline.isGift) ||
    (typeof payload.note === 'string' && /gift|လက်ဆောင်/i.test(payload.note));

  const accountId = resolveAccountId(payload.account, options.accounts, isGift);
  const categoryId = resolveCategoryId(payload.category, options.categories, type);

  const personName =
    typeof payload.personName === 'string' && payload.personName.trim()
      ? payload.personName.trim()
      : offline.personName;

  const note =
    typeof payload.note === 'string' && payload.note.trim()
      ? payload.note.trim()
      : offline.note;

  const date = normalizeDateValue(payload.date, offline.date);
  const currency = CURRENCY_CODES.includes(payload.currency as CurrencyCode)
    ? (payload.currency as CurrencyCode)
    : undefined;

  const result: SmartLogParseResult = {
    type,
    amount,
    accountId: accountId ?? offline.accountId,
    toAccountId: type === 'transfer' ? offline.toAccountId : null,
    categoryId: categoryId ?? offline.categoryId,
    note,
    date,
    dateMatched: date !== todayLocalString() || offline.dateMatched,
    currency: currency ?? null,
    isGift,
    giftMatched: isGift,
    personName,
    amountMatched: amount !== null,
    accountMatched: accountId !== null || offline.accountMatched,
    categoryMatched: categoryId !== null || offline.categoryMatched,
    typeMatched: true,
  };

  return result;
}

function buildPrompt(
  text: string,
  options: SmartLogParseOptions,
  lang: Language
): string {
  const today = todayLocalString();
  const activeCurrency = options.currency ?? 'IDR';
  const accountLines = options.accounts
    .map(
      (account) =>
        `- id="${account.id}" name="${account.name}" kind="${account.kind}" currency="${account.currency}"`
    )
    .join('\n');
  const categoryLines = options.categories
    .map(
      (category) =>
        `- id="${category.id}" name="${category.name}" kind="${category.kind}"`
    )
    .join('\n');

  return [
    'You extract one personal-finance transaction from a spoken or typed sentence in English or Burmese.',
    `Today is ${today} (local date). Preferred display currency is ${activeCurrency}. Active app language: ${lang}.`,
    'Return ONLY a JSON object that matches this strict schema:',
    '{"type":"expense"|"income"|"transfer","amount":number|null,"currency":"IDR"|"MMK"|"USD"|"EUR"|"THB","category":string|null,"account":string|null,"date":"YYYY-MM-DD","note":string,"personName":string|null,"isGift":boolean}',
    'Rules:',
    '- Resolve relative dates ("today", "yesterday", "last friday", "မနေ့က", "ဒီနေ့") and explicit dates ("dec 15", "15/12", "ဒီဇင်ဘာ ၁၅") to YYYY-MM-DD.',
    '- If no date is mentioned, use today.',
    '- "type" is "income" for salary or money received, "transfer" for moving money between own accounts, otherwise "expense".',
    '- If someone gives you money as a gift / for nothing / no debt (e.g. "Grace gave me 50k cash for nothing", "လက်ဆောင် / အပေး (ပြန်မပေးရ)"), set type="income", isGift=true, and put the giver in personName.',
    '- "account" and "category" must be exact ids from the lists below when one fits, otherwise null.',
    '- "note" is a short clean human label (e.g. "Coffee", "Grace", "Lunch") with filler words removed.',
    '- "amount" is a positive number. Handle "50k" = 50000, "ထောင်" = thousand, "သိန်း" = 100000.',
    '',
    'Accounts:',
    accountLines || '(none)',
    '',
    'Categories:',
    categoryLines || '(none)',
    '',
    `Sentence: ${text}`,
  ].join('\n');
}

/**
 * Optional Gemini-powered parser. Returns null on any error or missing key so
 * callers can fall back seamlessly to the instant offline parser.
 */
export async function parseSmartLogWithGemini(
  input: string,
  options: SmartLogParseOptions,
  apiKey: string,
  lang: Language
): Promise<SmartLogParseResult | null> {
  const trimmed = input.trim();
  const key = apiKey.trim();
  if (!trimmed || !key) return null;

  const offline = parseSmartLog(trimmed, options);
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildPrompt(trimmed, options, lang) }],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['expense', 'income', 'transfer'] },
              amount: { type: 'number', nullable: true },
              currency: { type: 'string', enum: CURRENCY_CODES },
              category: { type: 'string', nullable: true },
              account: { type: 'string', nullable: true },
              date: { type: 'string' },
              note: { type: 'string' },
              personName: { type: 'string', nullable: true },
              isGift: { type: 'boolean' },
            },
            required: [
              'type',
              'amount',
              'currency',
              'category',
              'account',
              'date',
              'note',
              'personName',
              'isGift',
            ],
          },
        },
      }),
    });

    if (!response.ok) return null;
    const json = (await response.json()) as GeminiResponse;
    const rawText =
      json.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('')
        .trim() ?? '';
    if (!rawText) return null;

    const cleanedText = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const payload = JSON.parse(cleanedText) as GeminiPayload;
    return mapGeminiPayload(payload, options, offline);
  } catch {
    return null;
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}
