import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { OfflineSyncService } from '../../services/mobile/offlineSyncService';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('OfflineSyncService', () => {
  let service: OfflineSyncService;

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    service = new OfflineSyncService();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should queue sessions in localStorage when offline', () => {
    const session = service.queueSession({
      task: 'Math Revision',
      type: 'focus',
      startTime: '2026-09-19T10:00:00Z',
      endTime: '2026-09-19T10:25:00Z',
      duration: 1500,
      mood: 'energized',
    });

    expect(session.id).toBeDefined();
    expect(session.task).toBe('Math Revision');

    const queue = service.getQueue();
    expect(queue).toHaveLength(1);
    expect(queue[0].duration).toBe(1500);
  });

  it('syncPendingSessions should flush queued sessions to backend API when online', async () => {
    service.queueSession({
      task: 'Physics Practice',
      type: 'focus',
      startTime: '2026-09-19T11:00:00Z',
      endTime: '2026-09-19T11:25:00Z',
      duration: 1500,
    });

    vi.mocked(api.post).mockResolvedValueOnce({ data: { success: true } });

    const result = await service.syncPendingSessions();
    expect(result.syncedCount).toBe(1);
    expect(result.failedCount).toBe(0);

    expect(api.post).toHaveBeenCalledWith('/sessions', expect.objectContaining({
      task: 'Physics Practice',
      duration: 1500,
    }));

    expect(service.getQueue()).toHaveLength(0);
  });

  it('should retain failed sessions in the queue if network request fails', async () => {
    service.queueSession({
      task: 'Chemistry Problem Set',
      type: 'focus',
      startTime: '2026-09-19T12:00:00Z',
      endTime: '2026-09-19T12:25:00Z',
      duration: 1500,
    });

    vi.mocked(api.post).mockRejectedValueOnce(new Error('Network error'));

    const result = await service.syncPendingSessions();
    expect(result.syncedCount).toBe(0);
    expect(result.failedCount).toBe(1);

    expect(service.getQueue()).toHaveLength(1);
  });
});
