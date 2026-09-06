import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TimerModal } from '@/components/deepstudy/TimerModal';

vi.mock('@/store/useTimerStore', () => ({
  useTimerStore: () => ({ mode: 'stopwatch', setMode: vi.fn(), setTotalDuration: vi.fn() }),
}));

vi.mock('@/services/timerPresetService', () => ({
  timerPresetService: { getPresets: vi.fn().mockResolvedValue([]) },
}));

vi.mock('sonner', () => ({ toast: { info: vi.fn(), success: vi.fn(), error: vi.fn() } }));

describe('TimerModal', () => {
  it('shows the stopwatch state without timer preset controls', () => {
    render(
      <TimerModal
        isOpen
        onClose={vi.fn()}
        mode="stopwatch"
        onModeChange={vi.fn()}
        isDeepFocus={false}
        onToggleDeepFocus={vi.fn()}
      />,
    );

    expect(screen.getByText('Track your time without limits.')).toBeInTheDocument();
    expect(screen.queryByText('Preset:')).not.toBeInTheDocument();
  });
});
