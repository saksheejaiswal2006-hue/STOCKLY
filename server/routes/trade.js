import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { getPrice } from '../lib/prices.js';
import { ensureUser } from '../lib/users.js';
import { FieldValue } from 'firebase-admin/firestore';
import { createTradeNotification } from '../lib/notifications.js';
import { STOCK_METADATA } from '../lib/symbols.js';
import { executeDemoTrade } from '../lib/demoStore.js';

export const tradeRouter = Router();

tradeRouter.post('/buy', handler('BUY'));
tradeRouter.post('/sell', handler('SELL'));

function handler(side) {
  return async (req, res, next) => {
    try {
      const { symbol, qty } = req.body;
      if (!symbol || !qty || qty <= 0) return res.status(400).json({ error: 'Invalid symbol/qty' });

      const price = getPrice(symbol);
      if (!price) return res.status(404).json({ error: 'Unknown symbol' });

      await ensureUser(req.uid, req.user.name);
      const result = await executeTrade(req.uid, symbol.toUpperCase(), side, +qty, price);
      res.json(result);
    } catch (e) {
      next(e);
    }
  };
}

async function executeTrade(uid, symbol, side, qty, price) {
  const cost = +(price * qty).toFixed(2);
  const name = STOCK_METADATA[symbol]?.name || symbol;

  if (uid === 'demo-user-shashwat') {
    return executeDemoTrade(uid, side, symbol, qty, price);
  }

  const db = getDb();
  const userRef = db.doc(`users/${uid}`);
  const holdingRef = db.doc(`users/${uid}/holdings/${symbol}`);

  return db.runTransaction(async (tx) => {
    const [userSnap, holdingSnap] = await Promise.all([
      tx.get(userRef),
      tx.get(holdingRef),
    ]);

    const userData = userSnap.data();
    if (!userData) throw Object.assign(new Error('User not found'), { status: 404 });

    const holding = holdingSnap.exists ? holdingSnap.data() : null;

    if (side === 'BUY') {
      if (userData.balance < cost) throw Object.assign(new Error('Insufficient balance'), { status: 400 });

      const newQty = (holding?.qty || holding?.shares || 0) + qty;
      const newAvg = holding
        ? +((holding.avgPrice * (holding.qty || holding.shares) + price * qty) / newQty).toFixed(2)
        : price;

      tx.update(userRef, { balance: +(userData.balance - cost).toFixed(2) });
      tx.set(holdingRef, { symbol, qty: newQty, avgPrice: newAvg, userId: uid }, { merge: true });
    } else {
      const currentQty = holding?.qty || holding?.shares || 0;
      if (!holding || currentQty < qty) throw Object.assign(new Error('Insufficient shares'), { status: 400 });

      const realizedPnl = +((price - holding.avgPrice) * qty).toFixed(2);
      const newQty = currentQty - qty;

      tx.update(userRef, {
        balance: +(userData.balance + cost).toFixed(2),
        realizedPnl: FieldValue.increment(realizedPnl),
      });

      if (newQty === 0) tx.delete(holdingRef);
      else tx.update(holdingRef, { qty: newQty });
    }

    const orderRef = db.collection('transactions').doc();
    tx.set(orderRef, {
      userId: uid, symbol, name, type: side, qty, price, cost,
      timestamp: FieldValue.serverTimestamp(),
    });

    setImmediate(() => {
      createTradeNotification(uid, side, symbol, qty, price, orderRef.id).catch(err => {
        console.error('Failed to create trade notification:', err);
      });
    });

    return { ok: true, side, symbol, qty, price, cost, orderId: orderRef.id };
  });
}
