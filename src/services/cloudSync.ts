import {
  collection,
  doc,
  onSnapshot,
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
  payload: Partial<{
    accounts: Account[];
    transactions: Transaction[];
    categories: TransactionCategory[];
    splitBills: SplitBill[];
    preferences: CloudPreferences;
  }>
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

      const result: WorkspaceSnapshotData = {
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      };

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (!data) return;
        // Skip echoing back our own just-written snapshot unless coming from cache bootstrap
        const isOwnEcho = data.clientId === SESSION_CLIENT_ID;
        if (isOwnEcho && !snapshot.metadata.fromCache) return;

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
          };
        }
      });

      onData(result, false);
    },
    (err) => {
      onError(err);
    }
  );
}
