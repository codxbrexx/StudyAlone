const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "tasks";

class TaskRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createTask(taskData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = taskData;
    const docId = id || _id;

    const dataToSave = {
      ...rest,
      userId: String(rest.userId || rest.user),
      user: String(rest.userId || rest.user),
      status: rest.status || "todo",
      priority: rest.priority || "medium",
      completedPomodoros: rest.completedPomodoros || 0,
      createdAt: rest.createdAt || admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (docId) {
      await this.collection.doc(String(docId)).set(dataToSave, { merge: true });
      return { id: String(docId), _id: String(docId), ...dataToSave };
    } else {
      const docRef = await this.collection.add(dataToSave);
      return { id: docRef.id, _id: docRef.id, ...dataToSave };
    }
  }

  async getTasksByUser(userId, filter = {}) {
    if (!this.collection || !userId) return [];
    let query = this.collection.where("userId", "==", String(userId));

    if (filter.status) {
      query = query.where("status", "==", filter.status);
    }
    if (filter.priority) {
      query = query.where("priority", "==", filter.priority);
    }

    const snapshot = await query.orderBy("createdAt", "desc").get();
    return snapshotToArray(snapshot);
  }

  async getTaskById(id) {
    if (!this.collection || !id) return null;
    const doc = await this.collection.doc(String(id)).get();
    return docToData(doc);
  }

  async updateTask(id, updates) {
    if (!this.collection || !id) return null;
    const cleanUpdates = {
      ...updates,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    delete cleanUpdates.id;
    delete cleanUpdates._id;

    await this.collection.doc(String(id)).set(cleanUpdates, { merge: true });
    return this.getTaskById(id);
  }

  async deleteTask(id) {
    if (!this.collection || !id) return false;
    await this.collection.doc(String(id)).delete();
    return true;
  }
}

module.exports = new TaskRepository();
