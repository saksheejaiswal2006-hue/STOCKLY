import { getDb } from './firebase.js';
import { FieldValue } from 'firebase-admin/firestore';
import { TRADING_CONFIG } from '../config.js';

export async function ensureUser(uid, name = 'Trader') {
  if (uid === TRADING_CONFIG.DEMO_USER_ID) {
    return {
      uid,
      displayName: TRADING_CONFIG.DEMO_USER_NAME,
      balance: TRADING_CONFIG.INITIAL_BALANCE,
      totalProfit: TRADING_CONFIG.DEMO_PROFIT,
      rank: 142,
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
    balance: TRADING_CONFIG.INITIAL_BALANCE, 
    totalProfit: 0, 
    rank: 0,
    createdAt: FieldValue.serverTimestamp() 
  };
  
  await ref.set(user);
  return user;
}

export async function getWallet(uid) {
  if (uid === TRADING_CONFIG.DEMO_USER_ID) {
    return { balance: TRADING_CONFIG.INITIAL_BALANCE, totalProfit: TRADING_CONFIG.DEMO_PROFIT };
  }
  const snap = await getDb().doc(`users/${uid}`).get();
  return snap.exists ? snap.data() : null;
}

export async function getHoldings(uid) {
  if (uid === TRADING_CONFIG.DEMO_USER_ID) {
    return [
      { symbol: 'AAPL', qty: 10, avgPrice: 150.00 },
      { symbol: 'TSLA', qty: 5, avgPrice: 200.00 }
    ];
  }
  const snap = await getDb().collection(`users/${uid}/holdings`).get();
  return snap.docs.map(d => ({ symbol: d.id, ...d.data() }));
}

