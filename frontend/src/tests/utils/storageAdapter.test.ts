import { describe, it, expect, beforeEach } from 'vitest';
import {
  MemoryStorageAdapter,
  LocalStorageAdapter,
  getStorageAdapter,
  setStorageAdapter,
} from '../../services/storage/storageAdapter';

describe('StorageAdapter (Liskov Substitution & Single Responsibility)', () => {
  let memoryAdapter: MemoryStorageAdapter;
  let localAdapter: LocalStorageAdapter;

  beforeEach(() => {
    memoryAdapter = new MemoryStorageAdapter();
    localAdapter = new LocalStorageAdapter();
    localAdapter.clear();
  });

  it('MemoryStorageAdapter stores and retrieves JSON objects and primitives', () => {
    expect(memoryAdapter.getItem('nonexistent', 'default')).toBe('default');

    memoryAdapter.setItem('user_profile', { id: 'u1', name: 'Alex', xp: 500 });
    expect(memoryAdapter.getItem('user_profile')).toEqual({ id: 'u1', name: 'Alex', xp: 500 });

    expect(memoryAdapter.hasItem('user_profile')).toBe(true);
    memoryAdapter.removeItem('user_profile');
    expect(memoryAdapter.hasItem('user_profile')).toBe(false);
  });

  it('LocalStorageAdapter satisfies the same contract as MemoryStorageAdapter (LSP)', () => {
    localAdapter.setItem('test_token', 'jwt-xyz-123');
    expect(localAdapter.getItem('test_token')).toBe('jwt-xyz-123');

    localAdapter.setItem('room_config', { volume: 0.8, loop: true });
    expect(localAdapter.getItem('room_config')).toEqual({ volume: 0.8, loop: true });

    localAdapter.clear();
    expect(localAdapter.getItem('test_token')).toBeNull();
  });

  it('allows swapping the active global storage adapter (Dependency Inversion)', () => {
    const mockStorage = new MemoryStorageAdapter();
    mockStorage.setItem('key_1', 'custom_val');

    setStorageAdapter(mockStorage);
    expect(getStorageAdapter().getItem('key_1')).toBe('custom_val');

    // Reset back to standard adapter
    setStorageAdapter(new LocalStorageAdapter());
  });
});
