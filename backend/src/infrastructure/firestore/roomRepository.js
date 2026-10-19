const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "rooms";

class RoomRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createRoom(roomData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = roomData;
    const docId = id || _id;

    const dataToSave = {
      ...rest,
      name: rest.name || "Focus Nest",
      code: rest.code || `nest-${Math.random().toString(36).substring(2, 8)}`,
      hostId: String(rest.hostId || rest.host),
      participants: rest.participants || [],
      isPrivate: Boolean(rest.isPrivate),
      maxParticipants: rest.maxParticipants || 10,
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

  async getRoomByCode(code) {
    if (!this.collection || !code) return null;
    const snapshot = await this.collection.where("code", "==", code).limit(1).get();
    if (snapshot.empty) return null;
    return docToData(snapshot.docs[0]);
  }

  async getRoomById(id) {
    if (!this.collection || !id) return null;
    const doc = await this.collection.doc(String(id)).get();
    return docToData(doc);
  }

  async getPublicRooms(limit = 20) {
    if (!this.collection) return [];
    const snapshot = await this.collection
      .where("isPrivate", "==", false)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshotToArray(snapshot);
  }

  async updateParticipants(roomId, participants) {
    if (!this.collection || !roomId) return null;
    await this.collection.doc(String(roomId)).update({
      participants,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return this.getRoomById(roomId);
  }
}

module.exports = new RoomRepository();
