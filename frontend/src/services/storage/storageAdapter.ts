/**
 * Storage Adapter Interface and Implementations
 *
 * Implements:
 * - Dependency Inversion Principle (DIP): High-level hooks/stores depend on the IStorageAdapter abstraction.
 * - Single Responsibility Principle (SRP): Isolates persistence, serialization, and error recovery from UI hooks.
 * - Liskov Substitution Principle (LSP): MemoryStorageAdapter and LocalStorageAdapter are fully interchangeable.
 * - Open/Closed Principle (OCP): New storage engines (IndexedDB, EncryptedStorage) can be added without altering consumers.
 */

export interface IStorageAdapter {
  getItem<T>(key: string, defaultValue?: T): T | null;
  setItem<T>(key: string, value: T): boolean;
  removeItem(key: string): void;
  clear(): void;
  hasItem(key: string): boolean;
}

/**
 * In-Memory Storage Adapter (for tests, SSR, and graceful private-browsing fallback)
 */
export class MemoryStorageAdapter implements IStorageAdapter {
  private store: Map<string, string> = new Map();

  getItem<T>(key: string, defaultValue?: T): T | null {
    const item = this.store.get(key);
    if (item === undefined) {
      return defaultValue ?? null;
    }
    try {
      return JSON.parse(item) as T;
    } catch {
      return (item as unknown) as T;
    }
  }

  setItem<T>(key: string, value: T): boolean {
    try {
      this.store.set(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  hasItem(key: string): boolean {
    return this.store.has(key);
  }
}

/**
 * LocalStorage Adapter with graceful fallback to in-memory storage
 */
export class LocalStorageAdapter implements IStorageAdapter {
  private fallback: MemoryStorageAdapter | null = null;

  private isAvailable(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    try {
      const testKey = '__sa_storage_test__';
      window.localStorage.setItem(testKey, testKey);
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  private getFallback(): MemoryStorageAdapter {
    if (!this.fallback) {
      this.fallback = new MemoryStorageAdapter();
    }
    return this.fallback;
  }

  getItem<T>(key: string, defaultValue?: T): T | null {
    if (!this.isAvailable()) {
      return this.getFallback().getItem<T>(key, defaultValue);
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return defaultValue ?? null;
      }
      try {
        return JSON.parse(raw) as T;
      } catch {
        return (raw as unknown) as T;
      }
    } catch (error) {
      console.warn(`[StorageAdapter] Failed to read key "${key}":`, error);
      return defaultValue ?? null;
    }
  }

  setItem<T>(key: string, value: T): boolean {
    if (!this.isAvailable()) {
      return this.getFallback().setItem<T>(key, value);
    }
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      window.localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.warn(`[StorageAdapter] Failed to write key "${key}":`, error);
      // Fallback to memory on quota exceeded or permission denied
      return this.getFallback().setItem<T>(key, value);
    }
  }

  removeItem(key: string): void {
    if (!this.isAvailable()) {
      this.getFallback().removeItem(key);
      return;
    }
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.warn(`[StorageAdapter] Failed to remove key "${key}":`, error);
    }
  }

  clear(): void {
    if (!this.isAvailable()) {
      this.getFallback().clear();
      return;
    }
    try {
      window.localStorage.clear();
    } catch (error) {
      console.warn('[StorageAdapter] Failed to clear storage:', error);
    }
  }

  hasItem(key: string): boolean {
    if (!this.isAvailable()) {
      return this.getFallback().hasItem(key);
    }
    try {
      return window.localStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  }
}

// Global default instance following the Service Locator / Default Concretion pattern
let defaultStorageAdapter: IStorageAdapter = new LocalStorageAdapter();

export function getStorageAdapter(): IStorageAdapter {
  return defaultStorageAdapter;
}

export function setStorageAdapter(adapter: IStorageAdapter): void {
  defaultStorageAdapter = adapter;
}

export const appStorage = defaultStorageAdapter;
