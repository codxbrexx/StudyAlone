const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "worklogs";

class WorkLogRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createWorkLog(logData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = logData;
    const docId = id || _id;
    const userId = String(rest.userId || rest.user);
    const startTime = rest.startTime ? new Date(rest.startTime) : new Date();

    const dataToSave = {
      ...rest,
      userId,
      user: userId,
      startTime: admin.firestore.Timestamp.fromDate(startTime),
      endTime: rest.endTime ? admin.firestore.Timestamp.fromDate(new Date(rest.endTime)) : null,
      breakTime: rest.breakTime || 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (docId) {
      await this.collection.doc(String(docId)).set(dataToSave, { merge: true });
      return { id: String(docId), _id: String(docId), ...dataToSave, startTime, endTime: rest.endTime };
    } else {
      const docRef = await this.collection.add(dataToSave);
      return { id: docRef.id, _id: docRef.id, ...dataToSave, startTime, endTime: rest.endTime };
    }
  }

  async getActiveWorkLog(userId) {
    if (!this.collection || !userId) return null;
    const snapshot = await this.collection
      .where("userId", "==", String(userId))
      .where("endTime", "==", null)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    return docToData(snapshot.docs[0]);
  }

  async clockOutWorkLog(logId, endTime = new Date(), breakTime = 0) {
    if (!this.collection || !logId) return null;
    await this.collection.doc(String(logId)).update({
      endTime: admin.firestore.Timestamp.fromDate(new Date(endTime)),
      breakTime,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    const updated = await this.collection.doc(String(logId)).get();
    return docToData(updated);
  }

  async getWorkLogsByUser(userId, limit = 50) {
    if (!this.collection || !userId) return [];
    const snapshot = await this.collection
      .where("userId", "==", String(userId))
      .orderBy("startTime", "desc")
      .limit(limit)
      .get();

    return snapshotToArray(snapshot);
  }
}

module.exports = new WorkLogRepository();
