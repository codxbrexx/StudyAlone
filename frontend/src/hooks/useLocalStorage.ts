import { useState } from 'react';
import { getStorageAdapter, type IStorageAdapter } from '../services/storage/storageAdapter';

/**
 * useLocalStorage Hook
 *
 * Implements:
 * - Dependency Inversion Principle (DIP): Injects IStorageAdapter with getStorageAdapter() default.
 * - Single Responsibility Principle (SRP): UI state management is cleanly separated from storage serialization.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  adapter: IStorageAdapter = getStorageAdapter()
) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const item = adapter.getItem<T>(key);
    return item !== null ? item : initialValue;
  });

  const setValue = (value: T | ((val: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value;
    setStoredValue(valueToStore);
    adapter.setItem<T>(key, valueToStore);
  };

  return [storedValue, setValue] as const;
}

