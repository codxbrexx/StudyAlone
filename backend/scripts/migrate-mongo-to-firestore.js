/**
 * Deep Study: MongoDB to Firebase Firestore Migration CLI Script
 *
 * Usage:
 *   node scripts/migrate-mongo-to-firestore.js [--dry-run]
 *
 * Requirements:
 *   - MONGO_URI in .env
 *   - Firebase credentials (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)
 *     or FIRESTORE_EMULATOR_HOST
 */

require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const { db, admin, isFirebaseConfigured } = require("../src/config/firebase");

// Mongoose Models
const User = require("../src/models/User");
const Task = require("../src/models/Task");
const Note = require("../src/models/Note");
const Session = require("../src/models/Session");
const WorkLog = require("../src/models/WorkLog");
const FocusRoom = require("../src/models/FocusRoom");

const isDryRun = process.argv.includes("--dry-run");

async function commitInBatches(collectionName, items, transformFn) {
  if (items.length === 0) {
    console.log(`  [${collectionName}] 0 records to migrate.`);
    return 0;
  }

  console.log(`  [${collectionName}] Found ${items.length} records. Processing...`);
  if (isDryRun) {
    console.log(`  [${collectionName}] [DRY RUN] Would write ${items.length} documents.`);
    return items.length;
  }

  const BATCH_SIZE = 400;
  let batch = db.batch();
  let countInBatch = 0;
  let totalCommitted = 0;

  for (const item of items) {
    const { docId, data } = transformFn(item);
    const docRef = db.collection(collectionName).doc(String(docId));
    batch.set(docRef, data, { merge: true });
    countInBatch++;

    if (countInBatch >= BATCH_SIZE) {
      await batch.commit();
      totalCommitted += countInBatch;
      console.log(`  [${collectionName}] Committed ${totalCommitted}/${items.length}...`);
      batch = db.batch();
      countInBatch = 0;
    }
  }

  if (countInBatch > 0) {
    await batch.commit();
    totalCommitted += countInBatch;
  }

  console.log(`  [${collectionName}] Done! Migrated ${totalCommitted} documents.`);
  return totalCommitted;
}

async function runMigration() {
  console.log("=================================================");
  console.log("🚀 Deep Study: MongoDB -> Firestore Migration");
  console.log("=================================================");
  if (isDryRun) {
    console.log("⚠️  MODE: DRY-RUN (No writes will be committed)");
  }

  if (!isFirebaseConfigured && !process.env.FIRESTORE_EMULATOR_HOST) {
    console.error("\n❌ Firebase is not configured.");
    console.error("Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY");
    console.error("or set FIRESTORE_EMULATOR_HOST in backend/.env before running.\n");
    process.exit(1);
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("\n❌ MONGO_URI is missing from backend/.env\n");
    process.exit(1);
  }

  console.log("\nConnecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB successfully.\n");

  const summary = {};

  try {
    // 1. Users
    const users = await User.find({}).lean();
    summary.users = await commitInBatches("users", users, (u) => ({
      docId: u._id,
      data: {
        name: u.name,
        email: u.email?.toLowerCase(),
        picture: u.picture,
        bio: u.bio || "",
        country: u.country || "",
        role: u.role || "user",
        status: u.status || "active",
        points: u.points || 10,
        xp: u.xp || { total: 0, level: 1 },
        badges: u.badges || [],
        settings: u.settings || {},
        firebaseUid: u.firebaseUid || null,
        createdAt: u.createdAt || new Date(),
        updatedAt: u.updatedAt || new Date(),
      },
    }));

    // 2. Tasks
    const tasks = await Task.find({}).lean();
    summary.tasks = await commitInBatches("tasks", tasks, (t) => ({
      docId: t._id,
      data: {
        userId: String(t.user),
        user: String(t.user),
        title: t.title,
        description: t.description || "",
        status: t.status || "todo",
        priority: t.priority || "medium",
        completedPomodoros: t.completedPomodoros || 0,
        tags: t.tags || [],
        dueDate: t.dueDate || null,
        createdAt: t.createdAt || new Date(),
        updatedAt: t.updatedAt || new Date(),
      },
    }));

    // 3. Notes
    const notes = await Note.find({}).lean();
    summary.notes = await commitInBatches("notes", notes, (n) => ({
      docId: n._id,
      data: {
        userId: String(n.user),
        user: String(n.user),
        title: n.title,
        content: n.content || "",
        folder: n.folder || "General",
        tags: n.tags || [],
        isPinned: Boolean(n.isPinned),
        createdAt: n.createdAt || new Date(),
        updatedAt: n.updatedAt || new Date(),
      },
    }));

    // 4. Sessions & Stats Rollup
    const sessions = await Session.find({}).lean();
    summary.sessions = await commitInBatches("sessions", sessions, (s) => ({
      docId: s._id,
      data: {
        userId: String(s.user),
        user: String(s.user),
        taskId: s.task ? String(s.task) : null,
        type: s.type || "focus",
        duration: s.duration || 0,
        startTime: s.startTime || new Date(),
        endTime: s.endTime || null,
        mood: s.mood || null,
        createdAt: s.createdAt || new Date(),
      },
    }));

    // Compute pre-aggregated user stats
    if (!isDryRun) {
      console.log("  [Stats Rollup] Generating pre-aggregated summary documents...");
      const statsMap = {};
      for (const s of sessions) {
        if (s.type === "focus" && s.user) {
          const uid = String(s.user);
          if (!statsMap[uid]) {
            statsMap[uid] = { totalFocusMinutes: 0, totalSessions: 0, dailyDurations: {} };
          }
          const mins = Math.round((s.duration || 0) / 60);
          statsMap[uid].totalFocusMinutes += mins;
          statsMap[uid].totalSessions += 1;
          if (s.startTime) {
            const dayKey = new Date(s.startTime).toISOString().slice(0, 10);
            statsMap[uid].dailyDurations[dayKey] = (statsMap[uid].dailyDurations[dayKey] || 0) + mins;
          }
        }
      }

      for (const [uid, stats] of Object.entries(statsMap)) {
        await db.doc(`users/${uid}/stats/summary`).set(
          {
            ...stats,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }
      console.log(`  [Stats Rollup] Finished creating ${Object.keys(statsMap).length} user summaries.`);
    }

    // 5. WorkLogs
    const workLogs = await WorkLog.find({}).lean();
    summary.worklogs = await commitInBatches("worklogs", workLogs, (w) => ({
      docId: w._id,
      data: {
        userId: String(w.user),
        user: String(w.user),
        startTime: w.startTime || new Date(),
        endTime: w.endTime || null,
        breakTime: w.breakTime || 0,
        createdAt: w.createdAt || new Date(),
      },
    }));

    // 6. FocusRooms
    const rooms = await FocusRoom.find({}).lean();
    summary.rooms = await commitInBatches("rooms", rooms, (r) => ({
      docId: r._id,
      data: {
        name: r.name,
        code: r.code,
        hostId: String(r.host),
        participants: r.participants || [],
        isPrivate: Boolean(r.isPrivate),
        maxParticipants: r.maxParticipants || 10,
        createdAt: r.createdAt || new Date(),
      },
    }));

    console.log("\n=================================================");
    console.log("🎉 Migration Summary");
    console.log("=================================================");
    console.table(summary);
    console.log("All collections processed successfully.\n");
  } catch (error) {
    console.error("\n❌ Migration error:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

runMigration();
