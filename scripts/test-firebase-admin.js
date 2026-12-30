'use strict';

const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { deleteApp, initializeApp, SDK_VERSION } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');

const projectId = 'demo-eyesofazrael-admin';

// Require a local demo project before initializing any Firebase service.
function emulatorUrl(variable) {
  const host = process.env[variable];
  assert.match(host || '', /^(127\.0\.0\.1|localhost):\d+$/, `Missing local ${variable}`);
  return `http://${host}`;
}

// Exchange the temporary account's password for an emulator-issued ID token.
async function signIn(authUrl, credentials) {
  const endpoint = '/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo';
  const response = await fetch(authUrl + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...credentials, returnSecureToken: true })
  });
  assert.equal(response.status, 200, 'Auth emulator sign-in failed');
  return (await response.json()).idToken;
}

// Check both the Admin write and a client read subject to the project's rules.
async function checkFavorite(db, firestoreUrl, uid, token) {
  const ref = db.doc(`users/${uid}/user_favorites/admin-check`);
  const url = `${firestoreUrl}/v1/projects/${projectId}/databases/(default)/documents/${ref.path}`;
  await db.batch().create(ref, { uid, createdAt: FieldValue.serverTimestamp() }).commit();
  try {
    const snapshot = await ref.get();
    assert.ok(snapshot.get('createdAt').toMillis() > 0);
    const owner = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(owner.status, 200);
    assert.equal((await owner.json()).fields.uid.stringValue, uid);
    const guest = await fetch(url);
    assert.equal(guest.status, 403);
  } finally {
    await ref.delete();
  }
}

// Validate claims and account status with a fresh user on each run.
async function checkAccount(app, authUrl, firestoreUrl) {
  const auth = getAuth(app);
  const credentials = { email: `${randomUUID()}@example.test`, password: randomUUID() };
  const { uid } = await auth.createUser(credentials);
  try {
    await auth.setCustomUserClaims(uid, { adminCheck: true });
    const token = await signIn(authUrl, credentials);
    const decoded = await auth.verifyIdToken(token, true);
    assert.equal(decoded.uid, uid);
    assert.equal(decoded.adminCheck, true);
    await checkFavorite(getFirestore(app), firestoreUrl, uid, token);
    await auth.updateUser(uid, { disabled: true });
    await assert.rejects(auth.verifyIdToken(token, true), { code: 'auth/user-disabled' });
  } finally {
    await auth.deleteUser(uid);
  }
}

// Run only under emulators:exec and release the SDK's connections on failure too.
async function main() {
  assert.equal(process.env.GCLOUD_PROJECT, projectId, 'Run npm run test:admin');
  const authUrl = emulatorUrl('FIREBASE_AUTH_EMULATOR_HOST');
  const firestoreUrl = emulatorUrl('FIRESTORE_EMULATOR_HOST');
  const app = initializeApp({ projectId });
  try {
    await checkAccount(app, authUrl, firestoreUrl);
    console.log(`Firebase Admin ${SDK_VERSION} passed Auth and Firestore checks`);
  } finally {
    await deleteApp(app);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
