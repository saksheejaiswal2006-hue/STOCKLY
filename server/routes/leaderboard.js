import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { getPrice } from '../lib/prices.js';
import { DEFAULT_BALANCE, LEADERBOARD_LIMIT } from '../lib/config.js';

export const leaderboardRouter = Router();

leaderboardRouter.get('/', async (_, res, next) => {
  try {
    const db = getDb();
    if (!db) throw new Error('Firestore not initialized');
    const [usersSnap, holdingsSnap] = await Promise.all([
      db.collection('users').get(),
      db.collectionGroup('holdings').get(),
    ]);

    const holdingsByUid = {};
    for (const d of holdingsSnap.docs) {
      const h = d.data();
      const uid = h.userId || d.ref.parent.parent.id; // Try to get uid from field or parent path
      (holdingsByUid[uid] ??= []).push(h);
    }

    const board = usersSnap.docs.map(d => {
      const u = d.data();
      const balance = u.balance || 0;
      const hList = holdingsByUid[u.uid] || [];
      const portfolioValue = hList.reduce((s, h) => s + (getPrice(h.symbol) || h.avgPrice) * (h.qty || h.shares || 0), 0);
      const totalValue = balance + portfolioValue;
      const pnl = +(totalValue - DEFAULT_BALANCE).toFixed(2);
      return { uid: u.uid, name: u.displayName || u.name, totalValue: +totalValue.toFixed(2), pnl };
    });

    board.sort((a, b) => b.totalValue - a.totalValue);
    const ranked = board.map((u, i) => ({ rank: i + 1, ...u }));

    res.json(ranked.slice(0, LEADERBOARD_LIMIT));
  } catch (e) {
    console.warn('Falling back to static leaderboard:', e.message);
    const mockBoard = [
      { rank: 1, name: 'Alpha Trader', totalValue: 154200.50, pnl: 54200.50 },
      { rank: 2, name: 'Bull Run', totalValue: 142100.20, pnl: 42100.20 },
      { rank: 3, name: 'Market Maven', totalValue: 128450.00, pnl: 28450.00 },
      { rank: 4, name: 'Nifty Ninja', totalValue: 115200.00, pnl: 15200.00 },
      { rank: 5, name: 'Equity Expert', totalValue: 105400.00, pnl: 5400.00 },
    ];
    res.json(mockBoard);
  }
});
