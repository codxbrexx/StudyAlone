import { render, screen, fireEvent } from '@testing-library/react';
import { AmbientSoundModal } from '@/components/deepstudy/focuscanvas/AmbientSoundModal';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useAuth } from '@/context/AuthContext';
import { useSoundStore } from '@/store/useSoundStore';

// Mock Auth
vi.mock('@/context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

// Mock Sound Store
vi.mock('@/store/useSoundStore', () => ({
  useSoundStore: vi.fn(),
  WHITE_NOISE_SOUNDS: [
    { id: 'rain', name: 'Rain', emoji: '🌧️', isPremium: false },
    { id: 'night', name: 'Night', emoji: '🌙', isPremium: true },
  ],
}));

// Mock Router
const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

describe('AmbientSoundModal Entitlement Gating', () => {
  const mockToggleSound = vi.fn();
  const mockToggleMaster = vi.fn();
  const mockSetSoundVolume = vi.fn();
  const mockStopAll = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useSoundStore as any).mockReturnValue({
      isMasterOn: true,
      toggleMaster: mockToggleMaster,
      activeSoundIds: [],
      toggleSound: mockToggleSound,
      soundVolumes: {},
      setSoundVolume: mockSetSoundVolume,
      stopAll: mockStopAll,
    });
  });

  it('renders lock indicator on premium sounds for unentitled users and prompts upgrade', () => {
    (useAuth as any).mockReturnValue({
      user: {
        role: 'user',
        subscription: { plan: 'free', status: 'active', currentPeriodEnd: null },
      },
    });

    const onOpenCheckout = vi.fn();
    render(
      <AmbientSoundModal
        isOpen={true}
        onClose={vi.fn()}
        onOpenCheckout={onOpenCheckout}
      />
    );

    // Night is a premium sound, so it should display the Plus lock badge
    expect(screen.getByText('Plus')).toBeDefined();

    // Clicking the locked sound triggers upgrade callback
    const nightButton = screen.getByText('🌙');
    fireEvent.click(nightButton);
    expect(onOpenCheckout).toHaveBeenCalledWith('plus');
    expect(mockToggleSound).not.toHaveBeenCalled();
  });

  it('allows playing premium sounds without lock badge when user has paid subscription', () => {
    (useAuth as any).mockReturnValue({
      user: {
        role: 'user',
        subscription: {
          plan: 'plus',
          status: 'active',
          currentPeriodEnd: '2028-12-31T00:00:00.000Z',
        },
      },
    });

    const onOpenCheckout = vi.fn();
    render(
      <AmbientSoundModal
        isOpen={true}
        onClose={vi.fn()}
        onOpenCheckout={onOpenCheckout}
      />
    );

    // When entitled, no lock badge should be present
    expect(screen.queryByText('Plus')).toBeNull();

    // Clicking plays the sound directly
    const nightButton = screen.getByText('🌙');
    fireEvent.click(nightButton);
    expect(mockToggleSound).toHaveBeenCalledWith('night');
    expect(onOpenCheckout).not.toHaveBeenCalled();
  });
});
