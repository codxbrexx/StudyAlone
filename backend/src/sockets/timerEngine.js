const FocusRoom = require("../models/FocusRoom");
const RoomMessage = require("../models/RoomMessage");
const { awardXP } = require("../services/xpService");

// Map of active room timers: roomId -> { intervalId, deadline, timeLeft, totalDuration, mode, isActive }
const activeTimers = new Map();

function calculateSynergy(focusingCount) {
  if (focusingCount >= 5) return { multiplier: 1.5, bonusXP: 10, label: "Squad Synergy" };
  if (focusingCount >= 3) return { multiplier: 1.35, bonusXP: 5, label: "Trio Synergy" };
  if (focusingCount >= 2) return { multiplier: 1.2, bonusXP: 3, label: "Duo Synergy" };
  return { multiplier: 1.0, bonusXP: 0, label: "Solo Focus" };
}

function startRoomTimer(io, roomId, durationMinutes = 25, mode = "focus") {
  if (activeTimers.has(roomId)) {
    const timer = activeTimers.get(roomId);
    if (!timer.isActive) {
      // Resuming a paused timer with wall-clock deadline
      timer.isActive = true;
      timer.deadline = Date.now() + timer.timeLeft * 1000;
    }
    return timer;
  }

  const durationSec = Math.max(1, durationMinutes * 60);
  const now = Date.now();
  const state = {
    timeLeft: durationSec,
    mode: mode || "focus", // "focus" | "shortBreak" | "longBreak"
    isActive: true,
    totalDuration: durationSec,
    deadline: now + durationSec * 1000,
    intervalId: null,
  };

  state.intervalId = setInterval(async () => {
    if (!state.isActive) return;

    const remainingSec = Math.max(0, Math.round((state.deadline - Date.now()) / 1000));
    state.timeLeft = remainingSec;

    if (state.timeLeft <= 0) {
      clearInterval(state.intervalId);
      activeTimers.delete(roomId);

      // Timer complete! Transition state & award XP to active room participants
      try {
        const room = await FocusRoom.findById(roomId).populate("participants.user");
        if (room) {
          const config = room.timerConfig || {
            focusDuration: 25,
            shortBreakDuration: 5,
            longBreakDuration: 15,
            autoStart: false,
          };

          if (state.mode === "focus") {
            room.totalSessions = (room.totalSessions || 0) + 1;
            const sessionMinutes = Math.round(state.totalDuration / 60);
            room.totalFocusMinutes = (room.totalFocusMinutes || 0) + sessionMinutes;

            // Filter ONLY focusing participants for synergy and XP awards (FR-4)
            const focusingParticipants = (room.participants || []).filter(
              (p) => p.status === "focusing" && p.user && p.user._id && !p.user.isGuest
            );
            const focusingCount = focusingParticipants.length;
            const synergy = calculateSynergy(focusingCount);
            const baseXP = 15;
            // Apply synergy multiplier and flat bonus XP (DEC-4, §4.3)
            const xpPerParticipant = Math.round(baseXP * synergy.multiplier) + synergy.bonusXP;

            // Batch award XP only to actively focusing participants (FR-4, FR-13)
            await Promise.all(
              focusingParticipants.map(async (p) => {
                try {
                  await awardXP(p.user._id, xpPerParticipant, "room_focus_session");
                  p.xpEarned = (p.xpEarned || 0) + xpPerParticipant;
                  p.focusMinutes = (p.focusMinutes || 0) + sessionMinutes;
                } catch (xpErr) {
                  console.error(`Failed to award XP to user ${p.user._id}:`, xpErr);
                }
              })
            );

            // Shared Room Goal Progress
            let goalAchievedNow = false;
            if (room.focusGoal && typeof room.focusGoal.targetMinutes === "number") {
              room.focusGoal.currentMinutes = (room.focusGoal.currentMinutes || 0) + sessionMinutes;
              if (!room.focusGoal.achieved && room.focusGoal.currentMinutes >= room.focusGoal.targetMinutes) {
                room.focusGoal.achieved = true;
                goalAchievedNow = true;

                // Award room goal achievement bonus (+50 XP) to active participants
                await Promise.all(
                  focusingParticipants.map(async (p) => {
                    try {
                      await awardXP(p.user._id, 50, "room_goal_achieved");
                      p.xpEarned = (p.xpEarned || 0) + 50;
                    } catch (goalXpErr) {
                      console.error(`Failed to award goal XP to user ${p.user._id}:`, goalXpErr);
                    }
                  })
                );
              }
            }

            // Determine break mode and duration (FR-9)
            const isLongBreak = room.totalSessions % 4 === 0;
            const nextBreakMode = isLongBreak ? "longBreak" : "shortBreak";
            const breakDuration = isLongBreak
              ? config.longBreakDuration || 15
              : config.shortBreakDuration || 5;

            room.status = "break";
            await room.save();

            // Persist session log to #pomodoro-logs channel
            try {
              await RoomMessage.create({
                room: roomId,
                channel: "pomodoro-logs",
                sender: null,
                senderName: "Focus Bot",
                text: `Pomodoro completed (${sessionMinutes}m) · ${synergy.label} (${synergy.multiplier}x) · +${xpPerParticipant} XP awarded to ${focusingCount} active student${focusingCount === 1 ? "" : "s"}`,
                role: "system",
                createdAt: new Date(),
              });
            } catch {}

            io.to(roomId).emit("room:timer-complete", {
              mode: "focus",
              nextMode: nextBreakMode,
              nextDurationMinutes: breakDuration,
              message: `Focus session complete! Time for a ${isLongBreak ? "long" : "short"} break (${breakDuration}m).`,
              synergy: {
                focusingCount,
                multiplier: synergy.multiplier,
                label: synergy.label,
                xpAwarded: xpPerParticipant,
              },
            });

            if (room.focusGoal) {
              io.to(roomId).emit("room:goal-progress", {
                goal: room.focusGoal,
              });
              if (goalAchievedNow) {
                try {
                  await RoomMessage.create({
                    room: roomId,
                    channel: "pomodoro-logs",
                    sender: null,
                    senderName: "Focus Bot",
                    text: `Collective Room Goal Reached! Target of ${room.focusGoal.targetMinutes}m achieved · +50 XP bonus awarded to active participants!`,
                    role: "system",
                    createdAt: new Date(),
                  });
                } catch {}

                io.to(roomId).emit("room:goal-achieved", {
                  goal: room.focusGoal,
                  bonusXP: 50,
                  message: `Room focus goal of ${room.focusGoal.targetMinutes}m reached! +50 XP bonus!`,
                });
              }
            }

            // Auto-start break if configured
            if (config.autoStart) {
              startRoomTimer(io, roomId, breakDuration, nextBreakMode);
            }
          } else {
            // Break completed! Transition back to waiting/focus
            room.status = "waiting";
            await room.save();

            const nextFocusDuration = config.focusDuration || 25;
            io.to(roomId).emit("room:timer-complete", {
              mode: state.mode,
              nextMode: "focus",
              nextDurationMinutes: nextFocusDuration,
              message: "Break complete! Ready for next focus session.",
            });

            // Auto-start next focus if configured
            if (config.autoStart) {
              room.status = "focusing";
              await room.save();
              startRoomTimer(io, roomId, nextFocusDuration, "focus");
            }
          }
        }
      } catch (err) {
        console.error("Timer completion error:", err);
      }
      return;
    }

    io.to(roomId).emit("room:timer-sync", {
      timeLeft: state.timeLeft,
      totalDuration: state.totalDuration,
      mode: state.mode,
      isActive: state.isActive,
    });
  }, 1000);

  activeTimers.set(roomId, state);
  return state;
}

function pauseRoomTimer(io, roomId) {
  if (activeTimers.has(roomId)) {
    const timer = activeTimers.get(roomId);
    timer.isActive = false;
    if (io) {
      io.to(roomId).emit("room:timer-sync", {
        timeLeft: timer.timeLeft,
        totalDuration: timer.totalDuration,
        mode: timer.mode,
        isActive: false,
      });
    }
  }
}

function stopRoomTimer(io, roomId) {
  if (activeTimers.has(roomId)) {
    const timer = activeTimers.get(roomId);
    clearInterval(timer.intervalId);
    activeTimers.delete(roomId);
  }
  if (io) {
    io.to(roomId).emit("room:timer-sync", {
      timeLeft: 0,
      totalDuration: 0,
      mode: "focus",
      isActive: false,
    });
  }
}

function resetRoomTimer(io, roomId, durationMinutes = 25) {
  if (activeTimers.has(roomId)) {
    const timer = activeTimers.get(roomId);
    clearInterval(timer.intervalId);
    activeTimers.delete(roomId);
  }

  if (io) {
    io.to(roomId).emit("room:timer-sync", {
      timeLeft: durationMinutes * 60,
      totalDuration: durationMinutes * 60,
      mode: "focus",
      isActive: false,
    });
  }
}

function getTimerState(roomId) {
  return activeTimers.get(roomId) || null;
}

module.exports = {
  calculateSynergy,
  startRoomTimer,
  pauseRoomTimer,
  stopRoomTimer,
  resetRoomTimer,
  getTimerState,
};
