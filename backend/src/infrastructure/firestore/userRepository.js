const { db, admin, docToData, snapshotToArray } = require("./firestoreClient");

const COLLECTION_NAME = "users";

class UserRepository {
  get collection() {
    if (!db) return null;
    return db.collection(COLLECTION_NAME);
  }

  async createUser(userData) {
    if (!this.collection) return null;
    const { id, _id, ...rest } = userData;
    const docId = id || _id || rest.firebaseUid;

    const dataToSave = {
      ...rest,
      points: rest.points ?? 10,
      xp: rest.xp ?? { total: 0, weekly: 0, monthly: 0, daily: 0, level: 1 },
      badges: rest.badges ?? [],
      role: rest.role ?? "user",
      status: rest.status ?? "active",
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

  async getUserById(id) {
    if (!this.collection || !id) return null;
    const doc = await this.collection.doc(String(id)).get();
    return docToData(doc);
  }

  async getUserByEmail(email) {
    if (!this.collection || !email) return null;
    const snapshot = await this.collection.where("email", "==", email.toLowerCase()).limit(1).get();
    if (snapshot.empty) return null;
    return docToData(snapshot.docs[0]);
  }

  async getUserByFirebaseUid(uid) {
    if (!this.collection || !uid) return null;
    // Check direct docId first, then query field
    const directDoc = await this.collection.doc(String(uid)).get();
    if (directDoc.exists) return docToData(directDoc);

    const snapshot = await this.collection.where("firebaseUid", "==", uid).limit(1).get();
    if (snapshot.empty) return null;
    return docToData(snapshot.docs[0]);
  }

  async updateUser(id, updates) {
    if (!this.collection || !id) return null;
    const cleanUpdates = {
      ...updates,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    delete cleanUpdates.id;
    delete cleanUpdates._id;

    await this.collection.doc(String(id)).set(cleanUpdates, { merge: true });
    return this.getUserById(id);
  }

  async incrementUserXP(id, xpAmount) {
    if (!this.collection || !id) return null;
    await this.collection.doc(String(id)).update({
      "xp.total": admin.firestore.FieldValue.increment(xpAmount),
      "xp.daily": admin.firestore.FieldValue.increment(xpAmount),
      "xp.weekly": admin.firestore.FieldValue.increment(xpAmount),
      "xp.monthly": admin.firestore.FieldValue.increment(xpAmount),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return this.getUserById(id);
  }

  async addBadge(id, badgeName) {
    if (!this.collection || !id) return null;
    await this.collection.doc(String(id)).update({
      badges: admin.firestore.FieldValue.arrayUnion(badgeName),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return this.getUserById(id);
  }
}

module.exports = new UserRepository();
