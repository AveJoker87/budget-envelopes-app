import type { AppData, ReceiptRecord } from './types';

const DB_NAME = 'envelope-budget';
const DB_VERSION = 1;
const APP_STORE = 'app';
const RECEIPT_STORE = 'receipts';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(APP_STORE)) db.createObjectStore(APP_STORE);
      if (!db.objectStoreNames.contains(RECEIPT_STORE)) {
        db.createObjectStore(RECEIPT_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function run<T>(
  store: string,
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const request = action(tx.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export async function loadAppData(): Promise<AppData | null> {
  const value = await run<AppData | undefined>(APP_STORE, 'readonly', (store) => store.get('data'));
  return value ?? null;
}

export async function saveAppData(data: AppData): Promise<void> {
  await run(APP_STORE, 'readwrite', (store) => store.put(data, 'data'));
}

export async function putReceipt(receipt: ReceiptRecord): Promise<void> {
  await run(RECEIPT_STORE, 'readwrite', (store) => store.put(receipt));
}

export async function getReceipt(id: string): Promise<ReceiptRecord | undefined> {
  return run<ReceiptRecord | undefined>(RECEIPT_STORE, 'readonly', (store) => store.get(id));
}

export async function getAllReceipts(): Promise<ReceiptRecord[]> {
  return run<ReceiptRecord[]>(RECEIPT_STORE, 'readonly', (store) => store.getAll());
}

export async function deleteReceipt(id: string): Promise<void> {
  await run(RECEIPT_STORE, 'readwrite', (store) => store.delete(id));
}

export async function clearAllLocalData(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([APP_STORE, RECEIPT_STORE], 'readwrite');
    tx.objectStore(APP_STORE).clear();
    tx.objectStore(RECEIPT_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export type { ReceiptRecord };
