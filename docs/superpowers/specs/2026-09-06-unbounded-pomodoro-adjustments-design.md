# Unbounded Pomodoro Adjustments Design

## Goal

Let a user increase or decrease a Pomodoro countdown by any amount through the existing adjustment controls, whether the countdown is paused or running.

## Scope

This phase changes the shared countdown state and the global timer loop only. It does not change the button labels, add new controls, or alter stopwatch behavior.

## Behavior

- `+1`, `+5`, and `+10` increase a countdown without a maximum limit.
- `-1` and `-5` reduce a countdown but never below `0:00`.
- A running countdown uses the adjusted duration immediately; the next tick must not restore the prior amount.
- An idle or paused countdown retains its manually adjusted duration.
- Saved Pomodoro, short-break, and long-break preferences continue to apply when the user explicitly changes mode or updates that setting. They do not overwrite a manual adjustment.
- Stopwatch mode remains a count-up timer and does not expose countdown adjustments.

## Architecture

`useTimerStore` will own the optional wall-clock deadline for an active countdown. It will clear that deadline whenever the countdown stops. Its adjustment actions will update both the displayed remaining time and the deadline when one exists.

`GlobalTimer` will initialize a deadline when a countdown starts and calculate each tick from that deadline. Its settings synchronization will compare the current timer against the last applied settings duration, so only a real mode or preference change can reset an unmodified timer.

## Data Flow

1. The user selects an adjustment control in `focuscanvas/TimerDisplay`.
2. The component calls `addTime` or `subtractTime` in `useTimerStore`.
3. The store changes `timeLeft`; additions also extend `totalDuration`. If the timer is running, the store shifts the deadline by the same effective delta.
4. `GlobalTimer` calculates future countdown ticks from the shifted deadline.
5. When a mode or relevant preference changes, `GlobalTimer` applies the configured duration only if the current idle timer still equals the prior configured duration.

## Error Handling and Limits

The implementation clamps subtraction at zero. It does not add an arbitrary maximum duration. A missing or expired deadline is recreated from the current `timeLeft` when a countdown is started or resumed.

## Tests

- A paused manual adjustment remains above 25 minutes after settings synchronization runs.
- A running increase extends the remaining countdown rather than being overwritten by the original deadline.
- A decrease cannot produce a negative time value.
- Existing stopwatch and completion tests remain green.
