import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { getDemoTransactions } from '../lib/demoStore.js';

export const transactionsRouter = Router();

transactionsRouter.get('/', async (req, res, next) => {
  try {
    if (req.uid === 'demo-user-shashwat') {
      return res.json(getDemoTransactions());
    }

    const db = getDb();
    const snap = await db.collection('transactions')
      .where('userId', '==', req.uid)
      .orderBy('timestamp', 'desc')
      .limit(200)
      .get();

    const transactions = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      timestamp: d.data().timestamp?.toDate?.()?.toISOString() || d.data().timestamp,
    }));

    res.json(transactions);
  } catch (e) {
    next(e);
  }
});
