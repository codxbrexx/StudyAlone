const FocusRoom = require("../models/FocusRoom");
const RoomMessage = require("../models/RoomMessage");
const { awardXP } = require("../services/xpService");

// Map of active room timers: roomId -> { intervalId, timeLeft, mode, isActive }
const activeTimers = new Map();

function calculateSynergy(focusingCount) {
  if (focusingCount >= 5) return { multiplier: 1.5, bonusXP: 10, label: "Squad Synergy" };
  if (focusingCount >= 3) return { multiplier: 1.35, bonusXP: 5, label: "Trio Synergy" };
  if (focusingCount >= 2) return { multiplier: 1.2, bonusXP: 3, label: "Duo Synergy" };
  return { multiplier: 1.0, bonusXP: 0, label: "Solo Focus" };
}

function startRoomTimer(io, roomId, durationMinutes = 25) {
  if (activeTimers.has(roomId)) {
    const timer = activeTimers.get(roomId);
    timer.isActive = true;
    return timer;
  }

  const state = {
    timeLeft: durationMinutes * 60,
    mode: "focus", // "focus" | "shortBreak" | "longBreak"
    isActive: true,
    totalDuration: durationMinutes * 60,
    intervalId: null,
  };

  state.intervalId = setInterval(async () => {
    if (!state.isActive) return;

    state.timeLeft -= 1;

    if (state.timeLeft <= 0) {
      clearInterval(state.intervalId);
      activeTimers.delete(roomId);

      // Timer complete! Transition state & award XP to active room participants
      try {
        const room = await FocusRoom.findById(roomId).populate("participants.user");
        if (room) {
          if (state.mode === "focus") {
            room.status = "break";
            room.totalSessions += 1;
            const sessionMinutes = Math.round(state.totalDuration / 60);
            room.totalFocusMinutes += sessionMinutes;

            // Count focusing participants for dynamic synergy multiplier
            const focusingCount = room.participants.filter(
              (p) => p.status === "focusing"
            ).length;
            const synergy = calculateSynergy(focusingCount);
            const baseXP = 15;
            const xpPerParticipant = baseXP + synergy.bonusXP;

            // Award room XP to participants and track individual room stats
            for (const p of room.participants) {
              if (p.user && p.user._id && !p.user.isGuest) {
                await awardXP(p.user._id, xpPerParticipant, "room_focus_session");
                p.xpEarned = (p.xpEarned || 0) + xpPerParticipant;
                p.focusMinutes = (p.focusMinutes || 0) + sessionMinutes;
              }
            }

            // Shared Room Goal Progress
            let goalAchievedNow = false;
            if (room.focusGoal && typeof room.focusGoal.targetMinutes === "number") {
              room.focusGoal.currentMinutes = (room.focusGoal.currentMinutes || 0) + sessionMinutes;
              if (!room.focusGoal.achieved && room.focusGoal.currentMinutes >= room.focusGoal.targetMinutes) {
                room.focusGoal.achieved = true;
                goalAchievedNow = true;

                // Award room goal achievement bonus (+50 XP)
                for (const p of room.participants) {
                  if (p.user && p.user._id && !p.user.isGuest) {
                    await awardXP(p.user._id, 50, "room_goal_achieved");
                    p.xpEarned = (p.xpEarned || 0) + 50;
                  }
                }
              }
            }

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
              nextMode: "shortBreak",
              message: "Focus session complete! Take a break.",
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
                    text: `Collective Room Goal Reached! Target of ${room.focusGoal.targetMinutes}m achieved · +50 XP bonus awarded to all participants!`,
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
          } else {
            room.status = "waiting";
            await room.save();

            io.to(roomId).emit("room:timer-complete", {
              mode: "break",
              nextMode: "focus",
              message: "Break complete! Ready for next session.",
            });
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
    io.to(roomId).emit("room:timer-sync", {
      timeLeft: timer.timeLeft,
      totalDuration: timer.totalDuration,
      mode: timer.mode,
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

  io.to(roomId).emit("room:timer-sync", {
    timeLeft: durationMinutes * 60,
    totalDuration: durationMinutes * 60,
    mode: "focus",
    isActive: false,
  });
}

function getTimerState(roomId) {
  return activeTimers.get(roomId) || null;
}

module.exports = {
  startRoomTimer,
  pauseRoomTimer,
  resetRoomTimer,
  getTimerState,
};
