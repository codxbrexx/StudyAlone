const admin = require("firebase-admin");

let isFirebaseConfigured = false;
let db = null;
let auth = null;
let storage = null;

try {
  if (Array.isArray(admin.apps) && admin.apps.length > 0) {
    // App already initialized
    const app = admin.app();
    db = app.firestore();
    auth = app.auth();
    storage = app.storage();
    isFirebaseConfigured = true;
  } else if (process.env.FIRESTORE_EMULATOR_HOST) {
    // Local Firestore Emulator environment
    const app = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || "studyalone-emulator",
    });
    db = app.firestore();
    auth = app.auth();
    storage = app.storage();
    isFirebaseConfigured = true;
    console.log("[Firebase] Connected to local Firestore emulator at:", process.env.FIRESTORE_EMULATOR_HOST);
  } else if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    // Production / Staging service account credentials from env vars
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
    const app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || `${process.env.FIREBASE_PROJECT_ID}.appspot.com`,
    });
    db = app.firestore();
    auth = app.auth();
    storage = app.storage();
    isFirebaseConfigured = true;
    console.log("[Firebase] Initialized with Service Account for project:", process.env.FIREBASE_PROJECT_ID);
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Application Default Credentials
    const app = admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
    db = app.firestore();
    auth = app.auth();
    storage = app.storage();
    isFirebaseConfigured = true;
    console.log("[Firebase] Initialized with Application Default Credentials");
  } else {
    // Not yet configured; safe fallback for dev/test environments
    console.log("[Firebase] Notice: Firebase credentials not detected. Operating in dual-mode (MongoDB active).");
  }
} catch (error) {
  console.warn("[Firebase] Initialization notice:", error.message);
}

module.exports = {
  admin,
  db,
  auth,
  storage,
  isFirebaseConfigured,
};
