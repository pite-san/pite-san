import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  QuerySnapshot,
  writeBatch,
} from 'firebase/firestore';
import {
  Account,
  CurrencyCode,
  Language,
  PaymentTransferDetails,
  SplitBill,
  Transaction,
  TransactionCategory,
} from '../types/finance';
import { db } from './firebase';

export const SESSION_CLIENT_ID = `cli-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export interface CloudPreferences {
  lang: Language;
  currency: CurrencyCode;
  soundEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  paymentDetails: PaymentTransferDetails;
  theme?: 'light' | 'dark';
}

export interface WorkspaceSnapshotData {
  accounts?: Account[];
  transactions?: Transaction[];
  categories?: TransactionCategory[];
  splitBills?: SplitBill[];
  preferences?: CloudPreferences;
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

export async function pushWorkspaceToCloud(
  uid: string,
  payload: WorkspacePayload
): Promise<void> {
  if (!db) return;

  const batch = writeBatch(db);
  const now = new Date().toISOString();
  const colRef = collection(db, 'users', uid, 'appData');

  if (payload.accounts !== undefined) {
    batch.set(
      doc(colRef, 'accounts'),
      stripUndefined({
        items: payload.accounts,
        updatedAt: now,
        clientId: SESSION_CLIENT_ID,
      })
    );
  }
  if (payload.transactions !== undefined) {
    batch.set(
      doc(colRef, 'transactions'),
      stripUndefined({
        items: payload.transactions,
        updatedAt: now,
        clientId: SESSION_CLIENT_ID,
      })
    );
  }
  if (payload.categories !== undefined) {
    batch.set(
      doc(colRef, 'categories'),
      stripUndefined({
        items: payload.categories,
        updatedAt: now,
        clientId: SESSION_CLIENT_ID,
      })
    );
  }
  if (payload.splitBills !== undefined) {
    batch.set(
      doc(colRef, 'splitBills'),
      stripUndefined({
        items: payload.splitBills,
        updatedAt: now,
        clientId: SESSION_CLIENT_ID,
      })
    );
  }
  if (payload.preferences !== undefined) {
    batch.set(
      doc(colRef, 'preferences'),
      stripUndefined({
        ...payload.preferences,
        updatedAt: now,
        clientId: SESSION_CLIENT_ID,
      })
    );
  }

  await batch.commit();
}

function parseWorkspaceSnapshot(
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

    if (docSnap.id === 'accounts' && Array.isArray(data.items)) {
      result.accounts = data.items as Account[];
    } else if (docSnap.id === 'transactions' && Array.isArray(data.items)) {
      result.transactions = data.items as Transaction[];
    } else if (docSnap.id === 'categories' && Array.isArray(data.items)) {
      result.categories = data.items as TransactionCategory[];
    } else if (docSnap.id === 'splitBills' && Array.isArray(data.items)) {
      result.splitBills = data.items as SplitBill[];
    } else if (docSnap.id === 'preferences') {
      result.preferences = {
        lang: data.lang,
        currency: data.currency,
        soundEnabled: data.soundEnabled,
        dailyReminderEnabled: data.dailyReminderEnabled,
        dailyReminderTime: data.dailyReminderTime,
        paymentDetails: data.paymentDetails,
        ...(data.theme === 'dark' || data.theme === 'light' ? { theme: data.theme } : {}),
      };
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
    data.preferences !== undefined
  );
}

/**
 * Fetches the user's workspace from Cloud Firestore BEFORE any local data is
 * considered for upload. Uses the server as the authoritative source and only
 * falls back to the local cache when the server cannot be reached (offline).
 */
export async function fetchWorkspaceFromCloud(
  uid: string
): Promise<CloudWorkspaceFetchResult> {
  const empty: WorkspaceSnapshotData = { fromCache: false, hasPendingWrites: false };
  if (!db) return { exists: false, data: empty };

  const colRef = collection(db, 'users', uid, 'appData');
  let snapshot: QuerySnapshot;
  try {
    snapshot = await getDocsFromServer(colRef);
  } catch {
    try {
      snapshot = await getDocs(colRef);
    } catch {
      return { exists: false, data: empty };
    }
  }

  const data = parseWorkspaceSnapshot(snapshot, false);
  const exists = hasWorkspaceContent(data);
  return { exists, data };
}

export function subscribeWorkspaceCloud(
  uid: string,
  onData: (data: WorkspaceSnapshotData, isEmpty: boolean) => void,
  onError: (err: Error) => void
): () => void {
  if (!db) return () => undefined;

  const colRef = collection(db, 'users', uid, 'appData');
  return onSnapshot(
    colRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.empty) {
        onData(
          {
            fromCache: snapshot.metadata.fromCache,
            hasPendingWrites: snapshot.metadata.hasPendingWrites,
          },
          true
        );
        return;
      }

      const result = parseWorkspaceSnapshot(snapshot, true);
      onData(result, !hasWorkspaceContent(result));
    },
    (err) => {
      onError(err);
    }
  );
}
