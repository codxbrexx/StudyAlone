const User = require("../models/User");
const Task = require("../models/Task");
const Session = require("../models/Session");
const Feedback = require("../models/Feedback");
const Note = require("../models/Note");
const WorkLog = require("../models/WorkLog");
const Tag = require("../models/Tag");
const TimerPreset = require("../models/TimerPreset");
const StudyPlan = require("../models/StudyPlan");
const AiInsight = require("../models/AiInsight");
const Document = require("../models/Document");
const DocumentChunk = require("../models/DocumentChunk");
const SpotifyToken = require("../models/SpotifyToken");
const ChatMessage = require("../models/ChatMessage");
const FocusRoom = require("../models/FocusRoom");
const RoomMessage = require("../models/RoomMessage");

/** Permanently deletes a user and everything they own. */
async function deleteAccount(userId) {
  // Cascade delete everything the user owns. Owner field names differ per
  // model (`user` vs `userId`); ConsentLog and AuditLog are deliberately kept
  // as compliance records.
  await Promise.all([
    Task.deleteMany({ user: userId }),
    Session.deleteMany({ user: userId }),
    Feedback.deleteMany({ user: userId }),
    Note.deleteMany({ userId }),
    WorkLog.deleteMany({ user: userId }),
    Tag.deleteMany({ user: userId }),
    TimerPreset.deleteMany({ user: userId }),
    StudyPlan.deleteMany({ user: userId }),
    AiInsight.deleteMany({ user: userId }),
    Document.deleteMany({ user: userId }),
    DocumentChunk.deleteMany({ user: userId }),
    SpotifyToken.deleteMany({ user: userId }),
    ChatMessage.deleteMany({ $or: [{ sender: userId }, { recipient: userId }] }),
    RoomMessage.deleteMany({ sender: userId }),
    // Other people may still have history in rooms this user hosted, so close
    // those instead of deleting them.
    FocusRoom.updateMany({ host: userId }, { $set: { status: "closed" } }),
    FocusRoom.updateMany(
      { "participants.user": userId },
      { $pull: { participants: { user: userId } } },
    ),
    User.updateMany({ friends: userId }, { $pull: { friends: userId } }),
  ]);
  // Last, so a failure above leaves an account that can retry the deletion.
  await User.deleteOne({ _id: userId });
}

module.exports = { deleteAccount };
