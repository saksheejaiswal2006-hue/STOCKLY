import admin from 'firebase-admin';
import { readFileSync } from 'fs';

let db;

export function initFirebase() {
  const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  
  // Read project ID from frontend config to ensure verifyIdToken matches
  let projectId;
  try {
    const config = JSON.parse(readFileSync('../firebase-applet-config.json', 'utf8'));
    projectId = config.projectId;
  } catch (e) {
    console.warn("Could not read frontend firebase config for projectId.");
  }

  const opts = saPath
    ? { credential: admin.credential.cert(JSON.parse(readFileSync(saPath, 'utf8'))) }
    : { projectId: projectId || 'gen-lang-client-0998805201' };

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
