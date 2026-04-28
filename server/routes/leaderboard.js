import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { getPrice } from '../lib/prices.js';

export const leaderboardRouter = Router();

leaderboardRouter.get('/', async (_, res, next) => {
  try {
    const db = getDb();
    const [usersSnap, walletsSnap, holdingsSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('wallets').get(),
      db.collection('holdings').get(),
    ]);

    const wallets = Object.fromEntries(walletsSnap.docs.map(d => [d.data().uid, d.data()]));
    const holdingsByUid = {};
    for (const d of holdingsSnap.docs) {
      const h = d.data();
      (holdingsByUid[h.uid] ??= []).push(h);
    }

    const board = usersSnap.docs.map(d => {
      const u = d.data();
      const w = wallets[u.uid] || { balance: 0 };
      const hList = holdingsByUid[u.uid] || [];
      const portfolioValue = hList.reduce((s, h) => s + (getPrice(h.symbol) || h.avgPrice) * h.qty, 0);
      const totalValue = w.balance + portfolioValue;
      const pnl = +(totalValue - 100_000).toFixed(2);
      return { uid: u.uid, name: u.name, totalValue: +totalValue.toFixed(2), pnl };
    });

    board.sort((a, b) => b.totalValue - a.totalValue);
    const ranked = board.map((u, i) => ({ rank: i + 1, ...u }));

    res.json(ranked.slice(0, 50));
  } catch (e) {
    next(e);
  }
});
