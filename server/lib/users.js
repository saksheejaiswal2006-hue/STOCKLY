import { getDb } from './firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

const DEFAULT_BALANCE = 100_000;

export async function ensureUser(uid, name = 'Trader') {
  const db = getDb();
  const ref = db.doc(`users/${uid}`);
  const snap = await ref.get();

  if (snap.exists) return snap.data();

  const user = { uid, name, createdAt: FieldValue.serverTimestamp() };
  const wallet = { uid, balance: DEFAULT_BALANCE, portfolioValue: 0 };

  const batch = db.batch();
  batch.set(ref, user);
  batch.set(db.doc(`wallets/${uid}`), wallet);
  await batch.commit();

  return { ...user, ...wallet };
}

export async function getWallet(uid) {
  const snap = await getDb().doc(`wallets/${uid}`).get();
  return snap.exists ? snap.data() : null;
}

export async function getHoldings(uid) {
  const snap = await getDb().collection('holdings').where('uid', '==', uid).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
