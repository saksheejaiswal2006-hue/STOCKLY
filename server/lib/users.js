import { getDb } from './firebase.js';
import { FieldValue } from 'firebase-admin/firestore';
import { DEFAULT_BALANCE, DEFAULT_PROFIT, DEFAULT_RANK } from './config.js';

export async function ensureUser(uid, name = 'Trader') {
  if (uid === 'demo-user-shashwat') {
    return {
      uid,
      displayName: 'Guest Trader',
      balance: DEFAULT_BALANCE,
      totalProfit: DEFAULT_PROFIT,
      rank: DEFAULT_RANK,
      createdAt: new Date()
    };
  }

  const db = getDb();
  const ref = db.doc(`users/${uid}`);
  const snap = await ref.get();

  if (snap.exists) return snap.data();

  const user = { 
    uid, 
    displayName: name, 
    balance: DEFAULT_BALANCE, 
    totalProfit: 0, 
    rank: 0,
    createdAt: FieldValue.serverTimestamp() 
  };
  
  await ref.set(user);
  return user;
}

export async function getWallet(uid) {
  if (uid === 'demo-user-shashwat') {
    return { balance: DEFAULT_BALANCE, totalProfit: DEFAULT_PROFIT };
  }
  const snap = await getDb().doc(`users/${uid}`).get();
  return snap.exists ? snap.data() : null;
}

export async function getHoldings(uid) {
  if (uid === 'demo-user-shashwat') {
    return [
      { symbol: 'AAPL', qty: 10, avgPrice: 150.00 },
      { symbol: 'TSLA', qty: 5, avgPrice: 200.00 }
    ];
  }
  const snap = await getDb().collection(`users/${uid}/holdings`).get();
  return snap.docs.map(d => ({ symbol: d.id, ...d.data() }));
}

