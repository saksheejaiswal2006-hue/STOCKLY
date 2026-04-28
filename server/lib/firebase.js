import admin from 'firebase-admin';
import { readFileSync } from 'fs';

let db;

export function initFirebase() {
  const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const opts = saPath
    ? { credential: admin.credential.cert(JSON.parse(readFileSync(saPath, 'utf8'))) }
    : {};

  admin.initializeApp(opts);
  db = admin.firestore();
  return db;
}

export function getDb() {
  return db;
}

export function getAuth() {
  return admin.auth();
}
