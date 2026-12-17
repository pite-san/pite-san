import { z } from 'zod';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  QuerySnapshot,
  setDoc,
} from 'firebase/firestore';
import {
  Account,
  ColorMode,
  CurrencyCode,
  Language,
  MonthlyBudgetSetting,
  PaymentTransferDetails,
  SplitBill,
  ThemeId,
  Transaction,
  TransactionCategory,
  UserProfile,
} from '../types/finance';
import {
  accountSchema,
  categorySchema,
  cloudPreferencesSchema,
  profileInputSchema,
  splitBillSchema,
  transactionSchema,
} from '../schemas/finance';
import { db } from './firebase';

export { VALID_THEMES, normalizeColorMode, normalizeThemeId } from '../utils/preferences';

export const SESSION_CLIENT_ID = `cli-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Strict timeout used so cloud reads can never leave the UI stuck on "Syncing". */
export const CLOUD_FETCH_TIMEOUT_MS = 4000;

export interface CloudPreferences {
  lang: Language;
  currency: CurrencyCode;
  soundEnabled: boolean;
  hapticEnabled?: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  paymentDetails: PaymentTransferDetails;
  theme?: ThemeId | 'light' | 'dark';
  mode?: ColorMode;
  monthlyBudget?: MonthlyBudgetSetting | null;
}

/**
 * Cloud documents can originate from older builds or another device, so every
 * field is validated before it is allowed to hydrate local app state.
 */
export type CloudPreferencesSnapshot = Partial<CloudPreferences>;

export interface WorkspaceSnapshotData {
  accounts?: Account[];
  transactions?: Transaction[];
  categories?: TransactionCategory[];
  splitBills?: SplitBill[];
  preferences?: CloudPreferencesSnapshot;
  profile?: UserProfile;
  fromCache: boolean;
  hasPendingWrites: boolean;
}

export type WorkspacePayload = Partial<{
  accounts: Account[];
  transactions: Transaction[];
  categories: TransactionCategory[];
  splitBills: SplitBill[];
  preferences: CloudPreferences;
}>;

export interface CloudWorkspaceFetchResult {
  exists: boolean;
  data: WorkspaceSnapshotData;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('cloud-timeout'));
    }, ms);
    promise.then(
      (value) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/** Recursively strips undefined values so Firestore writes never fail */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Writes only the provided workspace slices to Cloud Firestore using setDoc.
 * Each setDoc resolves as soon as the write is acknowledged locally/remotely,
 * allowing the UI to switch to "Synced" immediately without waiting on
 * onSnapshot listener round-trips.
 */
export async function pushWorkspaceToCloud(uid: string, payload: WorkspacePayload): Promise<void> {
  if (!db) return;

  const now = new Date().toISOString();
  const colRef = collection(db, 'users', uid, 'appData');
  const writes: Promise<void>[] = [];

  if (payload.accounts !== undefined) {
    writes.push(
      setDoc(
        doc(colRef, 'accounts'),
        stripUndefined({
          items: payload.accounts,
          updatedAt: now,
          clientId: SESSION_CLIENT_ID,
        })
      )
    );
  }
  if (payload.transactions !== undefined) {
    writes.push(
      setDoc(
        doc(colRef, 'transactions'),
        stripUndefined({
          items: payload.transactions,
          updatedAt: now,
          clientId: SESSION_CLIENT_ID,
        })
      )
    );
  }
  if (payload.categories !== undefined) {
    writes.push(
      setDoc(
        doc(colRef, 'categories'),
        stripUndefined({
          items: payload.categories,
          updatedAt: now,
          clientId: SESSION_CLIENT_ID,
        })
      )
    );
  }
  if (payload.splitBills !== undefined) {
    writes.push(
      setDoc(
        doc(colRef, 'splitBills'),
        stripUndefined({
          items: payload.splitBills,
          updatedAt: now,
          clientId: SESSION_CLIENT_ID,
        })
      )
    );
  }
  if (payload.preferences !== undefined) {
    writes.push(
      setDoc(
        doc(colRef, 'preferences'),
        stripUndefined({
          ...payload.preferences,
          updatedAt: now,
          clientId: SESSION_CLIENT_ID,
        })
      )
    );
  }

  if (writes.length === 0) return;
  await Promise.all(writes);
}

export async function pushUserProfileToCloud(uid: string, profile: UserProfile): Promise<void> {
  if (!db) return;
  try {
    await withTimeout(
      setDoc(
        doc(db, 'users', uid, 'profile', 'main'),
        stripUndefined({
          ...profile,
          updatedAt: new Date().toISOString(),
          clientId: SESSION_CLIENT_ID,
        })
      ),
      CLOUD_FETCH_TIMEOUT_MS
    );
  } catch {
    // Profile cloud save is best-effort; local storage already holds it.
  }
}

export async function fetchUserProfileFromCloud(uid: string): Promise<UserProfile | null> {
  if (!db) return null;
  try {
    const snap = await withTimeout(
      getDoc(doc(db, 'users', uid, 'profile', 'main')),
      CLOUD_FETCH_TIMEOUT_MS
    );
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      username: typeof data.username === 'string' ? data.username : '',
      phone: typeof data.phone === 'string' ? data.phone : '',
      email: typeof data.email === 'string' ? data.email : '',
    };
  } catch {
    return null;
  }
}

/** Permanently removes all Firestore data for a user (appData + profile). */
export async function deleteUserCloudData(uid: string): Promise<void> {
  if (!db) return;
  try {
    const appDataSnap = await withTimeout(
      getDocs(collection(db, 'users', uid, 'appData')),
      CLOUD_FETCH_TIMEOUT_MS
    );
    const deletes: Promise<void>[] = [];
    appDataSnap.forEach((docSnap) => {
      deletes.push(deleteDoc(docSnap.ref));
    });
    deletes.push(deleteDoc(doc(db, 'users', uid, 'profile', 'main')));
    await Promise.all(deletes);
  } catch {
    // Best effort — proceed with account deletion even if offline.
  }
}

function parseProfileRecord(data: Record<string, unknown>): UserProfile {
  const parsed = profileInputSchema.safeParse(data);
  const value = parsed.success ? parsed.data : {};
  return {
    username: value.username ?? '',
    phone: value.phone ?? '',
    email: value.email ?? '',
  };
}

function parseCloudItems<T>(schema: z.ZodType<T>, items: unknown): T[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const valid: T[] = [];
  for (const item of items) {
    const parsed = schema.safeParse(item);
    if (parsed.success) valid.push(parsed.data);
  }
  return valid;
}

function parseCloudPreferences(data: Record<string, unknown>): CloudPreferencesSnapshot {
  const parsed = cloudPreferencesSchema.safeParse(data);
  if (!parsed.success) return {};
  const value = parsed.data;
  const normalizedTheme = value.theme;
  const normalizedMode = value.mode ?? (normalizedTheme === 'obsidian' ? 'dark' : 'light');
  const preferences: CloudPreferencesSnapshot = {};
  if (value.lang !== undefined) preferences.lang = value.lang;
  if (value.currency !== undefined) preferences.currency = value.currency;
  if (value.soundEnabled !== undefined) preferences.soundEnabled = value.soundEnabled;
  if (value.hapticEnabled !== undefined) preferences.hapticEnabled = value.hapticEnabled;
  if (value.dailyReminderEnabled !== undefined) {
    preferences.dailyReminderEnabled = value.dailyReminderEnabled;
  }
  if (value.dailyReminderTime !== undefined) {
    preferences.dailyReminderTime = value.dailyReminderTime;
  }
  if (value.paymentDetails !== undefined) {
    preferences.paymentDetails = value.paymentDetails;
  }
  if (normalizedTheme !== undefined) preferences.theme = normalizedTheme;
  preferences.mode = normalizedMode;
  if (value.monthlyBudget !== undefined) {
    preferences.monthlyBudget = value.monthlyBudget;
  }
  return preferences;
}

export function parseWorkspaceSnapshot(
  snapshot: QuerySnapshot,
  skipOwnEcho: boolean
): WorkspaceSnapshotData {
  const result: WorkspaceSnapshotData = {
    fromCache: snapshot.metadata.fromCache,
    hasPendingWrites: snapshot.metadata.hasPendingWrites,
  };

  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    if (!data) return;
    if (skipOwnEcho && data.clientId === SESSION_CLIENT_ID) return;

    if (docSnap.id === 'accounts') {
      const accounts = parseCloudItems(accountSchema, data.items);
      if (accounts !== undefined) result.accounts = accounts;
    } else if (docSnap.id === 'transactions') {
      const transactions = parseCloudItems(transactionSchema, data.items);
      if (transactions !== undefined) result.transactions = transactions;
    } else if (docSnap.id === 'categories') {
      const categories = parseCloudItems(categorySchema, data.items);
      if (categories !== undefined) result.categories = categories;
    } else if (docSnap.id === 'splitBills') {
      const splitBills = parseCloudItems(splitBillSchema, data.items);
      if (splitBills !== undefined) result.splitBills = splitBills;
    } else if (docSnap.id === 'preferences') {
      result.preferences = parseCloudPreferences(data);
    }
  });

  return result;
}

function hasWorkspaceContent(data: WorkspaceSnapshotData): boolean {
  return (
    data.accounts !== undefined ||
    data.transactions !== undefined ||
    data.categories !== undefined ||
    data.splitBills !== undefined ||
    data.preferences !== undefined ||
    data.profile !== undefined
  );
}

/**
 * Fetches the user's workspace from Cloud Firestore BEFORE any local data is
 * considered. The server is the authoritative source (getDocsFromServer).
 * Only when the server cannot be reached (offline) do we fall back to the
 * Firestore offline persistence cache so queued offline work can continue.
 */
export async function fetchWorkspaceFromCloud(uid: string): Promise<CloudWorkspaceFetchResult> {
  const empty: WorkspaceSnapshotData = { fromCache: false, hasPendingWrites: false };
  const dbRef = db;
  if (!dbRef) return { exists: false, data: empty };

  const colRef = collection(dbRef, 'users', uid, 'appData');
  const profileRef = doc(dbRef, 'users', uid, 'profile', 'main');

  const readWorkspace = async (fromServer: boolean): Promise<WorkspaceSnapshotData> => {
    const [snapshot, profileSnap] = await Promise.all([
      fromServer ? getDocsFromServer(colRef) : getDocs(colRef),
      fromServer ? getDocFromServer(profileRef) : getDoc(profileRef),
    ]);
    const data = parseWorkspaceSnapshot(snapshot, false);
    if (profileSnap.exists()) {
      data.profile = parseProfileRecord(profileSnap.data());
    }
    return data;
  };

  try {
    const data = await withTimeout(readWorkspace(true), CLOUD_FETCH_TIMEOUT_MS);
    return { exists: hasWorkspaceContent(data), data };
  } catch {
    // Server unreachable, offline, or timed out — use Firestore's offline cache.
    try {
      const data = await withTimeout(readWorkspace(false), 1500);
      return { exists: hasWorkspaceContent(data), data };
    } catch {
      return { exists: false, data: empty };
    }
  }
}

export function subscribeWorkspaceCloud(
  uid: string,
  onData: (data: WorkspaceSnapshotData, isEmpty: boolean) => void,
  onError: (err: Error) => void
): () => void {
  const dbRef = db;
  if (!dbRef) return () => undefined;

  const colRef = collection(dbRef, 'users', uid, 'appData');
  const profileRef = doc(dbRef, 'users', uid, 'profile', 'main');

  let appData: WorkspaceSnapshotData | null = null;
  let profileData: UserProfile | undefined;

  const emit = () => {
    if (!appData) return;
    const merged: WorkspaceSnapshotData = { ...appData };
    if (profileData !== undefined) merged.profile = profileData;
    onData(merged, !hasWorkspaceContent(merged));
  };

  const unsubscribeAppData = onSnapshot(
    colRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.empty) {
        appData = {
          fromCache: snapshot.metadata.fromCache,
          hasPendingWrites: snapshot.metadata.hasPendingWrites,
        };
      } else {
        appData = parseWorkspaceSnapshot(snapshot, true);
      }
      emit();
    },
    (err) => {
      onError(err);
    }
  );

  const unsubscribeProfile = onSnapshot(
    profileRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.exists()) {
        profileData = undefined;
        emit();
        return;
      }
      profileData = parseProfileRecord(snapshot.data());
      emit();
    },
    (err) => {
      onError(err);
    }
  );

  return () => {
    unsubscribeAppData();
    unsubscribeProfile();
  };
}
