/**
 * DaneshYar Unified Client Database Engine (IndexedDB + LocalStorage Mirror)
 * Provides structured multi-table persistence for courses, reels, users, articles,
 * notes, flashcards, activity logs, and global platform settings.
 */

export type DbStoreName =
  | 'courses'
  | 'reels'
  | 'users'
  | 'articles'
  | 'notes'
  | 'flashcards'
  | 'logs'
  | 'settings';

export const ALL_DB_STORES: DbStoreName[] = [
  'courses',
  'reels',
  'users',
  'articles',
  'notes',
  'flashcards',
  'logs',
  'settings',
];

const DB_NAME = 'DaneshYarDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      for (const store of ALL_DB_STORES) {
        if (!db.objectStoreNames.contains(store)) {
          const keyPath = store === 'settings' ? 'key' : 'id';
          db.createObjectStore(store, { keyPath });
        }
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open DaneshYarDB'));
    };
  });

  return dbPromise;
}

function lsFallbackKey(store: DbStoreName): string {
  return `dy_idb_fallback_${store}`;
}

function readLsFallback<T>(store: DbStoreName): T[] {
  try {
    const raw = localStorage.getItem(lsFallbackKey(store));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLsFallback<T>(store: DbStoreName, items: T[]): void {
  try {
    localStorage.setItem(lsFallbackKey(store), JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export async function dbGetAll<T>(store: DbStoreName): Promise<T[]> {
  try {
    const db = await openDatabase();
    return await new Promise<T[]>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const objStore = tx.objectStore(store);
      const req = objStore.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLsFallback<T>(store);
  }
}

export async function dbPut<T extends Record<string, any>>(store: DbStoreName, item: T): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const objStore = tx.objectStore(store);
      const req = objStore.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const keyField = store === 'settings' ? 'key' : 'id';
    const current = readLsFallback<T>(store);
    const idx = current.findIndex((r) => r[keyField] === item[keyField]);
    if (idx >= 0) current[idx] = item;
    else current.unshift(item);
    writeLsFallback(store, current);
  }
}

export async function dbPutMany<T extends Record<string, any>>(store: DbStoreName, items: T[]): Promise<void> {
  if (!items || items.length === 0) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const objStore = tx.objectStore(store);
      for (const item of items) {
        objStore.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const keyField = store === 'settings' ? 'key' : 'id';
    const current = readLsFallback<T>(store);
    const map = new Map<any, T>(current.map((r) => [r[keyField], r]));
    for (const item of items) {
      map.set(item[keyField], item);
    }
    writeLsFallback(store, Array.from(map.values()));
  }
}

export async function dbDelete(store: DbStoreName, id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const objStore = tx.objectStore(store);
      const req = objStore.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const keyField = store === 'settings' ? 'key' : 'id';
    const current = readLsFallback<any>(store).filter((r) => r[keyField] !== id);
    writeLsFallback(store, current);
  }
}

export async function dbClearStore(store: DbStoreName): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const objStore = tx.objectStore(store);
      const req = objStore.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    writeLsFallback(store, []);
  }
}

export async function dbGetSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDatabase();
    const record = await new Promise<any>((resolve, reject) => {
      const tx = db.transaction('settings', 'readonly');
      const req = tx.objectStore('settings').get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return record && record.value !== undefined ? (record.value as T) : fallback;
  } catch {
    const all = readLsFallback<any>('settings');
    const found = all.find((s) => s.key === key);
    return found ? (found.value as T) : fallback;
  }
}

export async function dbSetSetting<T>(key: string, value: T): Promise<void> {
  await dbPut('settings', { key, value, updatedAt: new Date().toISOString() });
}

/**
 * Seeds a store if empty, or merges new built-in items without overwriting user edits.
 */
export async function dbSeedOrMerge<T extends { id: string }>(
  store: DbStoreName,
  defaults: T[]
): Promise<T[]> {
  const existing = await dbGetAll<T>(store);
  if (existing.length === 0) {
    await dbPutMany(store, defaults);
    return defaults;
  }
  const existingIds = new Set(existing.map((x) => x.id));
  const missing = defaults.filter((d) => !existingIds.has(d.id));
  if (missing.length > 0) {
    await dbPutMany(store, missing);
    return [...existing, ...missing];
  }
  return existing;
}

export interface StoreStat {
  store: DbStoreName;
  count: number;
  approxBytes: number;
}

export async function getDatabaseStats(): Promise<StoreStat[]> {
  const stats: StoreStat[] = [];
  for (const store of ALL_DB_STORES) {
    const rows = await dbGetAll<any>(store);
    let approxBytes = 0;
    try {
      approxBytes = new Blob([JSON.stringify(rows)]).size;
    } catch {
      approxBytes = JSON.stringify(rows).length;
    }
    stats.push({ store, count: rows.length, approxBytes });
  }
  return stats;
}

export interface FullDatabaseBackup {
  app: 'DaneshYar';
  version: number;
  exportedAt: string;
  tables: Record<DbStoreName, any[]>;
}

export async function exportFullDatabase(): Promise<FullDatabaseBackup> {
  const tables = {} as Record<DbStoreName, any[]>;
  for (const store of ALL_DB_STORES) {
    tables[store] = await dbGetAll<any>(store);
  }
  return {
    app: 'DaneshYar',
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    tables,
  };
}

export async function importFullDatabase(
  backup: Partial<FullDatabaseBackup>,
  mode: 'merge' | 'replace' = 'merge'
): Promise<{ importedCounts: Record<string, number> }> {
  if (!backup?.tables || typeof backup.tables !== 'object') {
    throw new Error('فرمت فایل پشتیبان بانک داده معتبر نیست.');
  }
  const importedCounts: Record<string, number> = {};
  for (const store of ALL_DB_STORES) {
    const rows = backup.tables[store];
    if (Array.isArray(rows)) {
      if (mode === 'replace') {
        await dbClearStore(store);
      }
      if (rows.length > 0) {
        await dbPutMany(store, rows);
      }
      importedCounts[store] = rows.length;
    }
  }
  return { importedCounts };
}
