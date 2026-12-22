import api from '../api';

export interface QueuedSession {
  id: string;
  task?: string;
  type: 'focus' | 'break' | 'long_break';
  startTime: string;
  endTime: string;
  duration: number; // in seconds
  mood?: string;
  tag?: string;
  timestamp: number;
}

export class OfflineSyncService {
  private readonly STORAGE_KEY = 'studyalone_offline_sessions_queue';
  private isSyncing = false;

  isOnline(): boolean {
    if (typeof window === 'undefined' || !window.navigator) return true;
    return window.navigator.onLine !== false;
  }

  getQueue(): QueuedSession[] {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  queueSession(sessionData: Omit<QueuedSession, 'id' | 'timestamp'>): QueuedSession {
    const queue = this.getQueue();
    const queuedSession: QueuedSession = {
      ...sessionData,
      id: `offline_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    };

    queue.push(queuedSession);
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(queue));
    } catch (err) {
      console.warn('[OfflineSync] Failed to queue session to localStorage:', err);
    }

    return queuedSession;
  }

  clearQueue(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    localStorage.removeItem(this.STORAGE_KEY);
  }

  async syncPendingSessions(): Promise<{ syncedCount: number; failedCount: number }> {
    if (this.isSyncing) return { syncedCount: 0, failedCount: 0 };
    if (!this.isOnline()) return { syncedCount: 0, failedCount: 0 };

    const queue = this.getQueue();
    if (queue.length === 0) return { syncedCount: 0, failedCount: 0 };

    this.isSyncing = true;
    let syncedCount = 0;
    const remainingQueue: QueuedSession[] = [];

    for (const session of queue) {
      try {
        await api.post('/sessions', {
          task: session.task,
          type: session.type,
          startTime: session.startTime,
          endTime: session.endTime,
          duration: session.duration,
          mood: session.mood,
          tag: session.tag,
        });
        syncedCount++;
      } catch (err) {
        console.warn(`[OfflineSync] Failed to sync session ${session.id}:`, err);
        remainingQueue.push(session);
      }
    }

    try {
      if (remainingQueue.length > 0) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(remainingQueue));
      } else {
        this.clearQueue();
      }
    } catch {
      // Ignore storage errors
    }

    this.isSyncing = false;
    return { syncedCount, failedCount: remainingQueue.length };
  }

  init(onSyncComplete?: (syncedCount: number) => void): () => void {
    if (typeof window === 'undefined') return () => {};

    const handleOnline = async () => {
      const { syncedCount } = await this.syncPendingSessions();
      if (syncedCount > 0 && onSyncComplete) {
        onSyncComplete(syncedCount);
      }
    };

    window.addEventListener('online', handleOnline);

    // Initial background sync attempt if online
    if (this.isOnline()) {
      handleOnline().catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }
}

export const offlineSyncService = new OfflineSyncService();
export default offlineSyncService;
