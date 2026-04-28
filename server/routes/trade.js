import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { getPrice } from '../lib/prices.js';
import { ensureUser } from '../lib/users.js';
import { FieldValue } from 'firebase-admin/firestore';
import { createTradeNotification } from '../lib/notifications.js';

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
  const db = getDb();
  const walletRef = db.doc(`wallets/${uid}`);
  const holdingRef = db.doc(`holdings/${uid}_${symbol}`);
  const cost = +(price * qty).toFixed(2);

  return db.runTransaction(async (tx) => {
    const [walletSnap, holdingSnap] = await Promise.all([
      tx.get(walletRef),
      tx.get(holdingRef),
    ]);

    const wallet = walletSnap.data();
    if (!wallet) throw Object.assign(new Error('Wallet not found'), { status: 404 });

    const holding = holdingSnap.exists ? holdingSnap.data() : null;

    if (side === 'BUY') {
      if (wallet.balance < cost) throw Object.assign(new Error('Insufficient balance'), { status: 400 });

      const newQty = (holding?.qty || 0) + qty;
      const newAvg = holding
        ? +((holding.avgPrice * holding.qty + price * qty) / newQty).toFixed(2)
        : price;

      tx.update(walletRef, { balance: +(wallet.balance - cost).toFixed(2) });
      tx.set(holdingRef, { uid, symbol, qty: newQty, avgPrice: newAvg }, { merge: true });
    } else {
      if (!holding || holding.qty < qty) throw Object.assign(new Error('Insufficient shares'), { status: 400 });

      const newQty = holding.qty - qty;
      tx.update(walletRef, { balance: +(wallet.balance + cost).toFixed(2) });

      if (newQty === 0) tx.delete(holdingRef);
      else tx.update(holdingRef, { qty: newQty });
    }

    const orderRef = db.collection('orders').doc();
    tx.set(orderRef, {
      uid, symbol, type: side, qty, price, cost,
      ts: FieldValue.serverTimestamp(),
    });

    // Create notification after transaction (outside transaction to avoid conflicts)
    setImmediate(() => {
      createTradeNotification(uid, side, symbol, qty, price, orderRef.id).catch(err => {
        console.error('Failed to create trade notification:', err);
      });
    });

    return { ok: true, side, symbol, qty, price, cost, orderId: orderRef.id };
  });
}
