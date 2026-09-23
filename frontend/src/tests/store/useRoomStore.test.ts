import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRoomStore } from '@/store/useRoomStore';

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('@/services/socket', () => ({
  connectSocket: vi.fn(() => ({
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    connected: false,
  })),
  getSocket: vi.fn(() => ({
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    connected: false,
  })),
}));

describe('useRoomStore Discord-Compatible Community Channels', () => {
  beforeEach(() => {
    useRoomStore.setState({
      activeRoom: {
        _id: 'test-room-1',
        name: 'Algorithms Study Group',
        slug: 'algorithms-study-group',
        description: 'Deep dive into graph algorithms',
        host: { _id: 'host-1', name: 'Host Student' },
        maxParticipants: 20,
        visibility: 'public',
        ambientPreset: 'lofi',
        status: 'focusing',
        participants: [],
        totalFocusMinutes: 0,
        totalSessions: 0,
      },
      messages: [],
      activeChannel: 'general',
      channelLoading: false,
    });
  });

  it('initializes with activeChannel set to general', () => {
    const state = useRoomStore.getState();
    expect(state.activeChannel).toBe('general');
    expect(state.channelLoading).toBe(false);
  });

  it('updates activeChannel correctly when setActiveChannel is called', () => {
    useRoomStore.getState().setActiveChannel('resources');
    expect(useRoomStore.getState().activeChannel).toBe('resources');

    useRoomStore.getState().setActiveChannel('pomodoro-logs');
    expect(useRoomStore.getState().activeChannel).toBe('pomodoro-logs');
  });

  it('sends a chat message to the designated channel in offline fallback mode', () => {
    useRoomStore.getState().setActiveChannel('resources');
    useRoomStore.getState().sendChatMessage('Check out this CS reference sheet: https://example.com/cs');

    const messages = useRoomStore.getState().messages;
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toBe('Check out this CS reference sheet: https://example.com/cs');
    expect(messages[0].channel).toBe('resources');
    expect(messages[0].pinned).toBe(false);
  });

  it('toggles message pinning via pinChatMessage', async () => {
    useRoomStore.setState({
      messages: [
        {
          id: 'msg-1',
          user: { _id: 'user-1', name: 'Alice' },
          text: 'Exam date is next Monday',
          timestamp: '10:00 AM',
          channel: 'general',
          pinned: false,
        },
      ],
    });

    await useRoomStore.getState().pinChatMessage('msg-1');

    const updated = useRoomStore.getState().messages.find((m) => m.id === 'msg-1');
    expect(updated?.pinned).toBe(true);

    await useRoomStore.getState().pinChatMessage('msg-1');
    const unpinned = useRoomStore.getState().messages.find((m) => m.id === 'msg-1');
    expect(unpinned?.pinned).toBe(false);
  });

  it('resets channel state when leaving room', () => {
    useRoomStore.getState().setActiveChannel('resources');
    useRoomStore.getState().leaveRoom();

    const state = useRoomStore.getState();
    expect(state.activeRoom).toBeNull();
    expect(state.activeChannel).toBe('general');
    expect(state.messages).toHaveLength(0);
  });
});
