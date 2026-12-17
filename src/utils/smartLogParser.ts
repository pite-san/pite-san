import {
  Account,
  DefaultCategoryKey,
  TransactionCategory,
  TransactionType,
} from '../types/finance';

export interface SmartLogParseResult {
  type: TransactionType;
  amount: number | null;
  accountId: string | null;
  toAccountId: string | null;
  categoryId: string | null;
  note: string;
  amountMatched: boolean;
  accountMatched: boolean;
  categoryMatched: boolean;
  typeMatched: boolean;
}

export interface SmartLogParseOptions {
  accounts: Account[];
  categories: TransactionCategory[];
  recentAccountId?: string | null;
  fallbackType?: TransactionType;
}

interface TextRange {
  start: number;
  end: number;
}

interface TextToken extends TextRange {
  raw: string;
  normalized: string;
}

interface AmountCandidate extends TextRange {
  value: number;
  hasSuffix: boolean;
}

interface AccountMention extends TextRange {
  accountId: string;
  score: number;
  tokenStart: number;
  tokenEnd: number;
}

type AccountPreposition = 'from' | 'to' | null;

interface AccountMentionWithPrep extends AccountMention {
  prep: AccountPreposition;
}

interface CategoryKeywordGroup {
  family: DefaultCategoryKey;
  keywords: string[];
}

const BURMESE_DIGITS: Record<string, string> = {
  '၀': '0',
  '၁': '1',
  '၂': '2',
  '၃': '3',
  '၄': '4',
  '၅': '5',
  '၆': '6',
  '၇': '7',
  '၈': '8',
  '၉': '9',
};

const AMOUNT_REGEX =
  /(^|[^\p{L}\p{N}])(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?\s*(k|thousand|m|million|b|billion|ထောင်|သိန်း|သန်း)?(?=$|[^\p{L}\p{N}])/giu;

const INCOME_PATTERNS = [
  /\b(?:salary|salaries|got|receive|received|receiving|income|paid me|paycheck|payday|wage|wages|earned|earning|refund|refunded|bonus|cashback|freelance|commission|stipend|dividend|interest)\b/i,
  /(?:လစာ|ဝင်ငွေ|ရရှိ|အပိုဝင်ငွေ|ဘောနပ်စ်|သင်ကြားရေး)/u,
];

const TRANSFER_PATTERNS = [
  /\b(?:transfer|transferred|send|sent|move|moved|withdraw|withdrew)\b/i,
  /(?:လွှဲ|လွှဲပြောင်း|ပို့|ထုတ်)/u,
];

const CATEGORY_KEYWORDS: CategoryKeywordGroup[] = [
  {
    family: 'food',
    keywords: [
      'coffee',
      'cafe',
      'lunch',
      'dinner',
      'breakfast',
      'brunch',
      'food',
      'tea',
      'meal',
      'snack',
      'eat',
      'restaurant',
      'groceries',
      'grocery',
      'pizza',
      'burger',
      'noodles',
      'rice',
      'ကော်ဖီ',
      'ထမင်း',
      'နေ့လယ်စာ',
      'ညစာ',
      'မနက်စာ',
      'အစား',
      'မုန့်',
    ],
  },
  {
    family: 'transport',
    keywords: [
      'taxi',
      'gojek',
      'grab',
      'bus',
      'mrt',
      'lrt',
      'bts',
      'train',
      'fuel',
      'petrol',
      'ride',
      'fare',
      'toll',
      'parking',
      'car',
      'bike',
      'motorbike',
      'သယ်ယူ',
      'တက္ကစီ',
      'ကား',
      'ရထား',
      'ဓာတ်ဆီ',
    ],
  },
  {
    family: 'rent',
    keywords: [
      'rent',
      'bill',
      'bills',
      'wifi',
      'internet',
      'electricity',
      'electric',
      'water',
      'utility',
      'utilities',
      'phone',
      'mobile',
      'recharge',
      'အိမ်လခ',
      'မီတာခ',
      'ဘေလ်',
      'ဖုန်း',
      'အင်တာနက်',
      'မီး',
    ],
  },
  {
    family: 'salary',
    keywords: ['salary', 'wage', 'wages', 'paycheck', 'payday', 'stipend', 'လစာ', 'လုပ်ခ'],
  },
  {
    family: 'freelance',
    keywords: [
      'freelance',
      'bonus',
      'commission',
      'overtime',
      'project',
      'gig',
      'ဘောနပ်စ်',
      'အပိုဝင်ငွေ',
    ],
  },
  {
    family: 'shopping',
    keywords: [
      'shopping',
      'shop',
      'clothes',
      'clothing',
      'shirt',
      'shoes',
      'mall',
      'market',
      'amazon',
      'lazada',
      'shopee',
      'ဈေး',
      'အဝတ်',
      'ဖိနပ်',
    ],
  },
  {
    family: 'gifts',
    keywords: ['gift', 'present', 'donation', 'charity', 'လက်ဆောင်', 'လှူ'],
  },
];

const FAMILY_DEFAULT_KEYS: Record<DefaultCategoryKey, DefaultCategoryKey[]> = {
  food: ['food', 'coffee'],
  transport: ['transport'],
  rent: ['rent'],
  salary: ['salary'],
  shopping: ['shopping'],
  gifts: ['gifts'],
  coffee: ['coffee', 'food'],
  freelance: ['freelance'],
};

const FAMILY_NAME_HINTS: Record<DefaultCategoryKey, string[]> = {
  food: ['food', 'dining', 'meal', 'coffee', 'cafe'],
  transport: ['transport', 'travel', 'ride', 'car'],
  rent: ['rent', 'utilit', 'bill', 'home'],
  salary: ['salary', 'income', 'teach', 'wage'],
  shopping: ['shopping', 'shop', 'clothes'],
  gifts: ['gift', 'present', 'partner'],
  coffee: ['coffee', 'cafe', 'treat'],
  freelance: ['freelance', 'bonus', 'project', 'side'],
};

const STRONG_NOTE_FILLERS = new Set([
  'got',
  'receive',
  'received',
  'receiving',
  'income',
  'paid',
  'pay',
  'me',
  'spent',
  'spend',
  'spending',
  'bought',
  'buy',
  'purchase',
  'purchased',
  'transfer',
  'transferred',
  'send',
  'sent',
  'sending',
  'move',
  'moved',
  'moving',
  'withdraw',
  'withdrew',
  'log',
  'add',
  'record',
  'please',
  'kyat',
  'ks',
  'rp',
  'idr',
  'mmk',
  'usd',
  'eur',
  'thb',
  'ကျပ်',
  'ရရှိ',
  'ဝင်ငွေ',
  'လွှဲ',
  'လွှဲပြောင်း',
  'ပို့',
]);

const WEAK_NOTE_FILLERS = new Set([
  'for',
  'on',
  'at',
  'to',
  'from',
  'into',
  'via',
  'using',
  'with',
  'by',
  'the',
  'a',
  'an',
  'my',
  'our',
  'of',
  'ကို',
  'မှာ',
  'တွင်',
  'သို့',
  'မှ',
  'နဲ့',
  'ဖြင့်',
  'အတွက်',
]);

function normalizeDigits(text: string): string {
  return text.replace(/[၀-၉]/g, (char) => BURMESE_DIGITS[char] ?? char);
}

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '');
}

function isMyanmarText(value: string): boolean {
  return /[\u1000-\u109F]/u.test(value);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(text: string, keyword: string): boolean {
  const haystack = text.toLowerCase();
  const needle = keyword.toLowerCase().trim();
  if (!needle) return false;
  if (isMyanmarText(needle)) return haystack.includes(needle);
  return new RegExp(
    `(^|[^a-z0-9])${escapeRegExp(needle)}(?=$|[^a-z0-9])`,
    'i'
  ).test(haystack);
}

function tokenizeWithRanges(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  const pattern = /\S+/gu;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const raw = match[0];
    const normalized = normalizeToken(raw);
    if (!normalized) continue;
    const start = match.index;
    tokens.push({
      raw,
      normalized,
      start,
      end: start + raw.length,
    });
  }
  return tokens;
}

function blankRanges(text: string, ranges: TextRange[]): string {
  if (ranges.length === 0) return text;
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  let result = '';
  let cursor = 0;
  for (const range of sorted) {
    if (range.end <= cursor) continue;
    const start = Math.max(range.start, cursor);
    result += text.slice(cursor, start);
    result += ' '.repeat(Math.max(0, range.end - start));
    cursor = range.end;
  }
  result += text.slice(cursor);
  return result;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const previous = new Array<number>(b.length + 1);
  const current = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) previous[j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j];
  }
  return previous[b.length];
}

function similarity(a: string, b: string): number {
  const longest = Math.max(a.length, b.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(a, b) / longest;
}

function detectType(
  text: string,
  fallbackType: TransactionType
): { type: TransactionType; matched: boolean } {
  if (TRANSFER_PATTERNS.some((pattern) => pattern.test(text))) {
    return { type: 'transfer', matched: true };
  }
  if (INCOME_PATTERNS.some((pattern) => pattern.test(text))) {
    return { type: 'income', matched: true };
  }
  return { type: fallbackType, matched: false };
}

function extractAmount(text: string): {
  amount: number | null;
  range: TextRange | null;
} {
  const candidates: AmountCandidate[] = [];
  AMOUNT_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = AMOUNT_REGEX.exec(text)) !== null) {
    const integerPart = match[2].replace(/,/g, '');
    const fractionPart = match[3] ?? '';
    const suffix = (match[4] ?? '').toLowerCase();
    let value = Number(fractionPart ? `${integerPart}.${fractionPart}` : integerPart);

    if (!Number.isFinite(value)) continue;

    if (suffix === 'k' || suffix === 'thousand' || suffix === 'ထောင်') {
      value *= 1_000;
    } else if (suffix === 'm' || suffix === 'million' || suffix === 'သန်း') {
      value *= 1_000_000;
    } else if (suffix === 'b' || suffix === 'billion') {
      value *= 1_000_000_000;
    } else if (suffix === 'သိန်း') {
      value *= 100_000;
    }

    value = Math.round(value * 100) / 100;
    if (!Number.isFinite(value) || value <= 0) continue;

    const start = (match.index ?? 0) + match[1].length;
    const end = (match.index ?? 0) + match[0].length;
    candidates.push({
      value,
      start,
      end,
      hasSuffix: Boolean(match[4]),
    });
  }

  if (candidates.length === 0) return { amount: null, range: null };

  const suffixed = candidates.filter((candidate) => candidate.hasSuffix);
  const pool = suffixed.length > 0 ? suffixed : candidates;
  let best = pool[0];
  for (const candidate of pool) {
    if (candidate.value > best.value) best = candidate;
  }

  return {
    amount: best.value,
    range: { start: best.start, end: best.end },
  };
}

function getAccountAliases(account: Account): string[] {
  const aliases = new Set<string>();
  const add = (value?: string) => {
    const trimmed = value?.trim();
    if (trimmed) aliases.add(trimmed);
  };

  add(account.name);
  if (account.defaultNameKey === 'cash') {
    add('cash');
    add('ငွေသား');
  }
  if (account.defaultNameKey === 'bank') {
    add('bank');
    add('ဘဏ်');
  }

  const nameTokens = account.name.trim().split(/\s+/).filter(Boolean);
  if (nameTokens.length > 1) {
    const lastToken = nameTokens[nameTokens.length - 1];
    if (lastToken.length >= 3) add(lastToken);
  }

  return [...aliases];
}

function rangesOverlap(a: TextRange, b: TextRange): boolean {
  return a.start < b.end && b.start < a.end;
}

function findAccountMentions(
  text: string,
  accounts: Account[]
): { mentions: AccountMention[]; tokens: TextToken[] } {
  const tokens = tokenizeWithRanges(text);
  if (tokens.length === 0 || accounts.length === 0) {
    return { mentions: [], tokens };
  }

  const rawMentions: AccountMention[] = [];

  for (const account of accounts) {
    const aliases = getAccountAliases(account);
    let bestForAccount: AccountMention | null = null;

    for (const alias of aliases) {
      const aliasTokens = alias
        .split(/\s+/)
        .map((token) => normalizeToken(token))
        .filter(Boolean);
      if (aliasTokens.length === 0) continue;
      const aliasJoined = aliasTokens.join('');
      if (!aliasJoined) continue;

      const threshold =
        aliasJoined.length <= 3 ? 1 : aliasJoined.length <= 5 ? 0.75 : 0.72;

      for (let index = 0; index + aliasTokens.length <= tokens.length; index += 1) {
        const windowTokens = tokens.slice(index, index + aliasTokens.length);
        const joined = windowTokens.map((token) => token.normalized).join('');
        let score = joined === aliasJoined ? 1 : similarity(joined, aliasJoined);

        if (
          score < threshold &&
          aliasTokens.length === 1 &&
          isMyanmarText(aliasJoined) &&
          windowTokens[0].normalized.includes(aliasJoined)
        ) {
          score = 0.9;
        }

        if (score < threshold) continue;

        const mention: AccountMention = {
          accountId: account.id,
          score,
          start: windowTokens[0].start,
          end: windowTokens[windowTokens.length - 1].end,
          tokenStart: index,
          tokenEnd: index + aliasTokens.length - 1,
        };

        if (
          !bestForAccount ||
          mention.score > bestForAccount.score ||
          (mention.score === bestForAccount.score && mention.start < bestForAccount.start)
        ) {
          bestForAccount = mention;
        }
      }
    }

    if (bestForAccount) rawMentions.push(bestForAccount);
  }

  const resolved: AccountMention[] = [];
  const byScore = [...rawMentions].sort(
    (a, b) => b.score - a.score || a.start - b.start
  );
  for (const mention of byScore) {
    if (resolved.some((existing) => rangesOverlap(existing, mention))) continue;
    resolved.push(mention);
  }

  return {
    mentions: resolved.sort((a, b) => a.start - b.start),
    tokens,
  };
}

function getPreposition(
  tokens: TextToken[],
  mention: AccountMention
): AccountPreposition {
  const previous = tokens[mention.tokenStart - 1];
  if (!previous) return null;
  const word = previous.normalized;
  if (word === 'to' || word === 'into' || word === 'towards' || word === 'သို့') {
    return 'to';
  }
  if (word === 'from' || word === 'outof' || word === 'မှ') {
    return 'from';
  }
  return null;
}

function resolveAccounts(
  mentions: AccountMention[],
  tokens: TextToken[],
  type: TransactionType,
  accounts: Account[],
  recentAccountId?: string | null
): {
  accountId: string | null;
  toAccountId: string | null;
  accountMatched: boolean;
  ranges: TextRange[];
} {
  const fallbackAccountId =
    (recentAccountId && accounts.some((account) => account.id === recentAccountId)
      ? recentAccountId
      : null) ??
    accounts.find((account) => account.kind === 'standard')?.id ??
    accounts[0]?.id ??
    null;

  const ranges = mentions.map((mention) => ({
    start: mention.start,
    end: mention.end,
  }));

  if (mentions.length === 0) {
    return {
      accountId: fallbackAccountId,
      toAccountId: null,
      accountMatched: false,
      ranges,
    };
  }

  const withPrep: AccountMentionWithPrep[] = mentions.map((mention) => ({
    ...mention,
    prep: getPreposition(tokens, mention),
  }));

  if (type !== 'transfer') {
    const best = [...withPrep].sort((a, b) => b.score - a.score)[0];
    return {
      accountId: best.accountId,
      toAccountId: null,
      accountMatched: true,
      ranges,
    };
  }

  const destination = withPrep.find((mention) => mention.prep === 'to');
  const source = withPrep.find((mention) => mention.prep === 'from');

  let accountId: string | null = null;
  let toAccountId: string | null = null;

  if (source && destination) {
    accountId = source.accountId;
    toAccountId = destination.accountId;
  } else if (destination) {
    accountId =
      fallbackAccountId === destination.accountId
        ? accounts.find((account) => account.id !== destination.accountId)?.id ??
          fallbackAccountId
        : fallbackAccountId;
    toAccountId = destination.accountId;
  } else if (source) {
    accountId = source.accountId;
    toAccountId =
      accounts.find((account) => account.id !== source.accountId)?.id ?? null;
  } else if (withPrep.length >= 2) {
    accountId = withPrep[0].accountId;
    toAccountId = withPrep[1].accountId;
  } else {
    accountId = withPrep[0].accountId;
    toAccountId =
      accounts.find((account) => account.id !== accountId)?.id ?? null;
  }

  if (toAccountId && accountId === toAccountId) {
    toAccountId =
      accounts.find((account) => account.id !== accountId)?.id ?? null;
  }

  return {
    accountId,
    toAccountId,
    accountMatched: true,
    ranges,
  };
}

function detectCategory(
  text: string,
  categories: TransactionCategory[],
  type: TransactionType
): { categoryId: string | null; matched: boolean } {
  if (type === 'transfer') return { categoryId: null, matched: false };

  const compatible = categories.filter(
    (category) => category.kind === type || category.kind === 'both'
  );
  const pool = compatible.length > 0 ? compatible : categories;
  if (pool.length === 0) return { categoryId: null, matched: false };

  let directCategory: TransactionCategory | null = null;
  let directScore = 0;
  for (const category of pool) {
    const name = category.name.trim();
    if (!name) continue;
    if (containsKeyword(text, name) && name.length + 5 > directScore) {
      directCategory = category;
      directScore = name.length + 5;
    }
  }
  if (directCategory) {
    return { categoryId: directCategory.id, matched: true };
  }

  let matchedFamily: DefaultCategoryKey | null = null;
  let familyScore = 0;
  for (const group of CATEGORY_KEYWORDS) {
    for (const keyword of group.keywords) {
      if (containsKeyword(text, keyword) && keyword.length > familyScore) {
        matchedFamily = group.family;
        familyScore = keyword.length;
      }
    }
  }

  if (!matchedFamily) {
    return { categoryId: pool[0]?.id ?? null, matched: false };
  }

  for (const key of FAMILY_DEFAULT_KEYS[matchedFamily]) {
    const found = pool.find((category) => category.defaultKey === key);
    if (found) return { categoryId: found.id, matched: true };
  }

  const hints = FAMILY_NAME_HINTS[matchedFamily];
  const byName = pool.find((category) =>
    hints.some((hint) => category.name.toLowerCase().includes(hint))
  );
  if (byName) return { categoryId: byName.id, matched: true };

  return { categoryId: pool[0]?.id ?? null, matched: true };
}

function cleanupNote(text: string): string {
  const tokens = text
    .replace(/[，,;；]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  const kept = tokens.filter((token) => {
    const normalized = normalizeToken(token);
    return normalized.length > 0 && !STRONG_NOTE_FILLERS.has(normalized);
  });

  while (kept.length > 0 && WEAK_NOTE_FILLERS.has(normalizeToken(kept[0]))) {
    kept.shift();
  }
  while (
    kept.length > 0 &&
    WEAK_NOTE_FILLERS.has(normalizeToken(kept[kept.length - 1]))
  ) {
    kept.pop();
  }

  let note = kept.join(' ').replace(/\s+/g, ' ').trim();
  note = note.replace(/^[\s,.;:!\-–—]+|[\s,.;:!\-–—]+$/g, '').trim();
  if (!note) return '';
  return note.charAt(0).toUpperCase() + note.slice(1);
}

/**
 * Fast, zero-dependency, fully offline parser for the Smart Quick-Log bar.
 * Accepts natural English and basic Burmese keywords/numerals, then maps the
 * result onto the user's real accounts and categories.
 */
export function parseSmartLog(
  input: string,
  options: SmartLogParseOptions
): SmartLogParseResult {
  const raw = (input ?? '').trim();
  const fallbackType = options.fallbackType ?? 'expense';

  if (!raw) {
    return {
      type: fallbackType,
      amount: null,
      accountId: null,
      toAccountId: null,
      categoryId: null,
      note: '',
      amountMatched: false,
      accountMatched: false,
      categoryMatched: false,
      typeMatched: false,
    };
  }

  const normalizedText = normalizeDigits(raw);
  const typeInfo = detectType(normalizedText, fallbackType);
  const amountInfo = extractAmount(normalizedText);
  const { mentions, tokens } = findAccountMentions(
    normalizedText,
    options.accounts
  );
  const accountInfo = resolveAccounts(
    mentions,
    tokens,
    typeInfo.type,
    options.accounts,
    options.recentAccountId
  );

  const removedRanges: TextRange[] = accountInfo.ranges;
  if (amountInfo.range) removedRanges.push(amountInfo.range);

  const categoryText = blankRanges(normalizedText, removedRanges);
  const categoryInfo = detectCategory(
    categoryText,
    options.categories,
    typeInfo.type
  );

  const note = cleanupNote(blankRanges(raw, removedRanges));

  return {
    type: typeInfo.type,
    amount: amountInfo.amount,
    accountId: accountInfo.accountId,
    toAccountId: accountInfo.toAccountId,
    categoryId: categoryInfo.categoryId,
    note,
    amountMatched: amountInfo.amount !== null,
    accountMatched: accountInfo.accountMatched,
    categoryMatched: categoryInfo.matched,
    typeMatched: typeInfo.matched,
  };
}
