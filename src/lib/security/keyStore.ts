/**
 * Secure API Key Store
 * - Encrypts keys before localStorage
 * - Falls back to session memory
 * - Auto-clears on tab close
 */

import { encryptData, decryptData, clearSessionKey } from './crypto';

const STORAGE_PREFIX = 'ai_playground_key_';
const memoryStore: Map<string, string> = new Map();

export type StorageMode = 'encrypted_local' | 'session_memory';

let currentMode: StorageMode = 'session_memory';

export function setStorageMode(mode: StorageMode): void {
  currentMode = mode;
}

export function getStorageMode(): StorageMode {
  return currentMode;
}

export async function storeApiKey(provider: string, key: string): Promise<void> {
  if (currentMode === 'encrypted_local') {
    try {
      const encrypted = await encryptData(key);
      localStorage.setItem(STORAGE_PREFIX + provider, encrypted);
    } catch {
      // Fallback to memory
      memoryStore.set(provider, key);
    }
  } else {
    memoryStore.set(provider, key);
  }
}

export async function getApiKey(provider: string): Promise<string | null> {
  if (currentMode === 'encrypted_local') {
    try {
      const encrypted = localStorage.getItem(STORAGE_PREFIX + provider);
      if (encrypted) return await decryptData(encrypted);
    } catch {
      // Key might be from a previous session (different encryption key)
      localStorage.removeItem(STORAGE_PREFIX + provider);
    }
  }
  return memoryStore.get(provider) || null;
}

export function removeApiKey(provider: string): void {
  memoryStore.delete(provider);
  localStorage.removeItem(STORAGE_PREFIX + provider);
}

export function clearAllKeys(): void {
  memoryStore.clear();
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
  clearSessionKey();
}

// Auto-clear memory store on tab close
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    memoryStore.clear();
    // Note: encrypted localStorage keys survive but can't be decrypted
    // without the session key (which is destroyed)
  });
}
