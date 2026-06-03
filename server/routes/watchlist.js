import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export const watchlistRouter = Router();

/**
 * GET /watchlist
 * Fetch user's watchlist
 */
watchlistRouter.get('/', async (req, res, next) => {
  try {
    if (req.uid === 'demo-user-shashwat') {
      return res.json([
        { symbol: 'AAPL', addedAt: new Date() },
        { symbol: 'TSLA', addedAt: new Date() }
      ]);
    }

    const db = getDb();
    const watchlistRef = db.collection(`watchlists/${req.uid}/items`);
    const snapshot = await watchlistRef.get();

    const items = snapshot.docs.map(doc => ({
      symbol: doc.id,
      ...doc.data()
    }));

    res.json(items);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /watchlist
 * Add symbol to user's watchlist
 */
watchlistRouter.post('/', async (req, res, next) => {
  try {
    const { symbol } = req.body;

    if (!symbol || typeof symbol !== 'string') {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    // Validate symbol format (uppercase alphanumeric only)
    const normalizedSymbol = symbol.toUpperCase().trim();
    if (!/^[A-Z0-9]+$/.test(normalizedSymbol)) {
      return res.status(400).json({ error: 'Invalid symbol format' });
    }

    if (req.uid === 'demo-user-shashwat') {
      return res.json({ ok: true, symbol: normalizedSymbol });
    }

    const db = getDb();
    const watchlistItemRef = db.doc(`watchlists/${req.uid}/items/${normalizedSymbol}`);

    // Check if already exists
    const existing = await watchlistItemRef.get();
    if (existing.exists) {
      return res.status(409).json({ error: 'Symbol already in watchlist' });
    }

    await watchlistItemRef.set({
      symbol: normalizedSymbol,
      addedAt: FieldValue.serverTimestamp(),
    });

    res.json({ ok: true, symbol: normalizedSymbol });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /watchlist/:symbol
 * Remove symbol from user's watchlist
 */
watchlistRouter.delete('/:symbol', async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const normalizedSymbol = symbol.toUpperCase().trim();

    if (req.uid === 'demo-user-shashwat') {
      return res.json({ ok: true, symbol: normalizedSymbol });
    }

    const db = getDb();
    const watchlistItemRef = db.doc(`watchlists/${req.uid}/items/${normalizedSymbol}`);

    // Check if exists
    const existing = await watchlistItemRef.get();
    if (!existing.exists) {
      return res.status(404).json({ error: 'Symbol not in watchlist' });
    }

    await watchlistItemRef.delete();

    res.json({ ok: true, symbol: normalizedSymbol });
  } catch (error) {
    next(error);
  }
});
