const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "notes";

class NoteRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createNote(noteData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = noteData;
    const docId = id || _id;

    const dataToSave = {
      ...rest,
      userId: String(rest.userId || rest.user),
      user: String(rest.userId || rest.user),
      title: rest.title || "Untitled Note",
      content: rest.content || "",
      folder: rest.folder || "General",
      tags: rest.tags || [],
      isPinned: Boolean(rest.isPinned),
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

  async getNotesByUser(userId, folder) {
    if (!this.collection || !userId) return [];
    let query = this.collection.where("userId", "==", String(userId));

    if (folder && folder !== "all") {
      query = query.where("folder", "==", folder);
    }

    const snapshot = await query.orderBy("updatedAt", "desc").get();
    return snapshotToArray(snapshot);
  }

  async getNoteById(id) {
    if (!this.collection || !id) return null;
    const doc = await this.collection.doc(String(id)).get();
    return docToData(doc);
  }

  async updateNote(id, updates) {
    if (!this.collection || !id) return null;
    const cleanUpdates = {
      ...updates,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    delete cleanUpdates.id;
    delete cleanUpdates._id;

    await this.collection.doc(String(id)).set(cleanUpdates, { merge: true });
    return this.getNoteById(id);
  }

  async deleteNote(id) {
    if (!this.collection || !id) return false;
    await this.collection.doc(String(id)).delete();
    return true;
  }
}

module.exports = new NoteRepository();
