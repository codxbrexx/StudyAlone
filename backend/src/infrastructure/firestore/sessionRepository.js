const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "sessions";

class SessionRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createSession(sessionData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = sessionData;
    const docId = id || _id;
    const userId = String(rest.userId || rest.user);
    const duration = rest.duration || 0;
    const durationMinutes = Math.round(duration / 60) || 0;
    const type = rest.type || "focus";
    const startTime = rest.startTime ? new Date(rest.startTime) : new Date();
    const todayKey = startTime.toISOString().slice(0, 10);

    const dataToSave = {
      ...rest,
      userId,
      user: userId,
      type,
      duration,
      startTime: admin.firestore.Timestamp.fromDate(startTime),
      endTime: rest.endTime ? admin.firestore.Timestamp.fromDate(new Date(rest.endTime)) : null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    let savedId = docId;
    if (docId) {
      await this.collection.doc(String(docId)).set(dataToSave, { merge: true });
    } else {
      const docRef = await this.collection.add(dataToSave);
      savedId = docRef.id;
    }

    // Atomic update of user's pre-aggregated stats document
    if (type === "focus" && userId) {
      await this.incrementUserSessionStats(userId, durationMinutes, todayKey);
    }

    return { id: String(savedId), _id: String(savedId), ...dataToSave, startTime, endTime: rest.endTime };
  }

  async incrementUserSessionStats(userId, focusMinutes, todayKey) {
    if (!db || !userId) return;
    try {
      const statsRef = db.doc(`users/${userId}/stats/summary`);
      await statsRef.set(
        {
          totalFocusMinutes: admin.firestore.FieldValue.increment(focusMinutes),
          totalSessions: admin.firestore.FieldValue.increment(1),
          lastActiveDate: todayKey,
          [`dailyDurations.${todayKey}`]: admin.firestore.FieldValue.increment(focusMinutes),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn("[SessionRepository] Error updating stats summary:", err.message);
    }
  }

  async getUserStatsSummary(userId) {
    if (!db || !userId) return null;
    const statsDoc = await db.doc(`users/${userId}/stats/summary`).get();
    if (!statsDoc.exists) {
      return {
        totalFocusMinutes: 0,
        totalSessions: 0,
        currentStreak: 0,
        dailyDurations: {},
      };
    }
    return docToData(statsDoc);
  }

  async getSessionsByUser(userId, filter = {}) {
    if (!this.collection || !userId) return [];
    let query = this.collection.where("userId", "==", String(userId));

    if (filter.startDate) {
      const startTimestamp = admin.firestore.Timestamp.fromDate(new Date(filter.startDate));
      query = query.where("startTime", ">=", startTimestamp);
    }

    const snapshot = await query.orderBy("startTime", "desc").limit(filter.limit || 100).get();
    return snapshotToArray(snapshot);
  }
}

module.exports = new SessionRepository();
