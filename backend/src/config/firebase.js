/**
 * Firebase Admin SDK Configuration — Hemos Backend
 * ===================================================
 * Initialises the Firebase Admin SDK using service-account credentials
 * sourced from environment variables.
 *
 * Usage:
 *   const { admin, db } = require('./config/firebase');
 */

const admin = require('firebase-admin');

/**
 * Initialise Firebase only once.  Subsequent `require()` calls receive the
 * same singleton app instance.
 */
if (!admin.apps.length) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (!projectId || !clientEmail || !privateKey) {
    console.warn(
      '[Firebase] Missing one or more required env vars ' +
        '(FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY). ' +
        'Firebase features will be unavailable.'
    );
  } else {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    console.log('[Firebase] Admin SDK initialised');
  }
}

// Expose the admin namespace and a convenience Firestore reference
module.exports = {
  admin,
  db: admin.apps.length ? admin.firestore() : null,
};
