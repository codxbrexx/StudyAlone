import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { FocusRoomPage } from '@/pages/FocusRoomPage';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useRoomStore } from '@/store/useRoomStore';
import { useAuth } from '@/context/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ roomId: 'room-123' }),
  };
});

vi.mock('@/store/useRoomStore', () => ({
  useRoomStore: vi.fn(),
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@/components/rooms/JoinRoomInvitation', () => ({
  JoinRoomInvitation: ({ room, onJoin, onDecline }: any) => (
    <div data-testid="join-invitation">
      <h1>Invite to {room?.name || 'Room'}</h1>
      <button onClick={onJoin}>Accept Join</button>
      <button onClick={onDecline}>Decline</button>
    </div>
  ),
}));

vi.mock('@/components/rooms/focusroom/FocusRoomShell', () => ({
  FocusRoomShell: ({ room }: any) => (
    <div data-testid="focus-room-shell">
      <h1>Focus Room Shell: {room?.name}</h1>
    </div>
  ),
}));

describe('FocusRoomPage (FR-15, FR-16, FR-28)', () => {
  const mockRoom = {
    _id: 'room-123',
    slug: 'deep-study-squad',
    name: 'Deep Study Squad',
    participants: [],
    host: { _id: 'host-1', name: 'Room Host' },
  };

  const mockJoinRoom = vi.fn().mockResolvedValue(undefined);
  const mockFetchRooms = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuth as any).mockReturnValue({
      user: { _id: 'user-1', name: 'Test Student' },
    });
  });

  it('renders JoinRoomInvitation for an unjoined user and does NOT bounce to /dashboard', () => {
    (useRoomStore as any).mockReturnValue({
      rooms: [mockRoom],
      fetchRooms: mockFetchRooms,
      activeRoom: null,
      joinRoom: mockJoinRoom,
      isLoading: false,
      error: null,
    });

    render(
      <MemoryRouter initialEntries={['/rooms/room-123']}>
        <Routes>
          <Route path="/rooms/:roomId" element={<FocusRoomPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('join-invitation')).toBeInTheDocument();
    expect(screen.getByText('Invite to Deep Study Squad')).toBeInTheDocument();
    // Must NOT navigate to /dashboard on mount
    expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
  });

  it('joins room and renders FocusRoomShell upon clicking Join without redirecting to /dashboard', async () => {
    (useRoomStore as any).mockReturnValue({
      rooms: [mockRoom],
      fetchRooms: mockFetchRooms,
      activeRoom: null,
      joinRoom: mockJoinRoom,
      isLoading: false,
      error: null,
    });

    render(
      <MemoryRouter initialEntries={['/rooms/room-123']}>
        <Routes>
          <Route path="/rooms/:roomId" element={<FocusRoomPage />} />
        </Routes>
      </MemoryRouter>
    );

    const joinBtn = screen.getByRole('button', { name: 'Accept Join' });
    fireEvent.click(joinBtn);

    expect(mockJoinRoom).toHaveBeenCalledWith('room-123', undefined);

    await waitFor(() => {
      expect(screen.getByTestId('focus-room-shell')).toBeInTheDocument();
    });

    // Proves FR-15 / FR-16: does NOT redirect to /dashboard
    expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
  });

  it('immediately renders FocusRoomShell if the user is already joined in this room', () => {
    (useRoomStore as any).mockReturnValue({
      rooms: [mockRoom],
      fetchRooms: mockFetchRooms,
      activeRoom: mockRoom,
      joinRoom: mockJoinRoom,
      isLoading: false,
      error: null,
    });

    render(
      <MemoryRouter initialEntries={['/rooms/room-123']}>
        <Routes>
          <Route path="/rooms/:roomId" element={<FocusRoomPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('focus-room-shell')).toBeInTheDocument();
    expect(screen.queryByTestId('join-invitation')).not.toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalledWith('/dashboard');
  });

  it('navigates to /rooms when declining the invitation', () => {
    (useRoomStore as any).mockReturnValue({
      rooms: [mockRoom],
      fetchRooms: mockFetchRooms,
      activeRoom: null,
      joinRoom: mockJoinRoom,
      isLoading: false,
      error: null,
    });

    render(
      <MemoryRouter initialEntries={['/rooms/room-123']}>
        <Routes>
          <Route path="/rooms/:roomId" element={<FocusRoomPage />} />
        </Routes>
      </MemoryRouter>
    );

    const declineBtn = screen.getByRole('button', { name: 'Decline' });
    fireEvent.click(declineBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/rooms');
  });
});
