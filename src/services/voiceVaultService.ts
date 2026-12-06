/**
 * IndexedDB vault for recorded personal voice blobs.
 * Keeping binary audio out of localStorage avoids the ~5MB quota cap and maps
 * cleanly onto Capacitor Filesystem when packaging for Android/iOS later.
 */
const DB_NAME = 'leadme_voice_vault_db';
const DB_VERSION = 1;
const STORE_NAME = 'voice_blobs';

interface StoredVoiceRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  updatedAt: number;
}

const memoryFallback = new Map<string, Blob>();

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export const voiceVaultService = {
  async saveBlob(id: string, blob: Blob): Promise<void> {
    memoryFallback.set(id, blob);
    const db = await openVaultDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const record: StoredVoiceRecord = {
          id,
          blob,
          mimeType: blob.type || 'audio/webm',
          updatedAt: Date.now(),
        };
        store.put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },

  async getBlob(id: string): Promise<Blob | null> {
    if (memoryFallback.has(id)) {
      return memoryFallback.get(id) ?? null;
    }

    const db = await openVaultDb();
    if (!db) return null;

    return new Promise<Blob | null>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => {
          const result = req.result as StoredVoiceRecord | undefined;
          if (result?.blob) {
            memoryFallback.set(id, result.blob);
            resolve(result.blob);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  },

  async deleteBlob(id: string): Promise<void> {
    memoryFallback.delete(id);
    const db = await openVaultDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },

  async clearAll(): Promise<void> {
    memoryFallback.clear();
    const db = await openVaultDb();
    if (!db) return;

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  },
};
