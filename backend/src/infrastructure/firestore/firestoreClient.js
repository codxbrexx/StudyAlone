const { db, admin, isFirebaseConfigured } = require("../../config/firebase");

/**
 * Normalizes a Firestore document snapshot into a plain JavaScript object.
 * Replaces Firestore Timestamps with ISO string dates and attaches the document ID.
 */
function docToData(doc) {
  if (!doc || !doc.exists) return null;
  const data = doc.data();
  const result = { id: doc.id, _id: doc.id };

  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value.toDate === "function") {
      result[key] = value.toDate();
    } else {
      result[key] = value;
    }
  }

  return result;
}

/**
 * Normalizes a Firestore QuerySnapshot into an array of plain JavaScript objects.
 */
function snapshotToArray(snapshot) {
  if (!snapshot || snapshot.empty) return [];
  return snapshot.docs.map(docToData);
}

module.exports = {
  db,
  admin,
  isFirebaseConfigured,
  docToData,
  snapshotToArray,
};
