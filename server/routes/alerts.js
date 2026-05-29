import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export const alertsRouter = Router();

/**
 * GET /alerts
 * Fetch user's price alerts
 */
alertsRouter.get('/', async (req, res, next) => {
  try {
    const db = getDb();
    const alertsRef = db.collection('priceAlerts')
      .where('userId', '==', req.uid)
      .orderBy('createdAt', 'desc');
    
    const snapshot = await alertsRef.get();

    const alerts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /alerts
 * Create a new price alert
 */
alertsRouter.post('/', async (req, res, next) => {
  try {
    const { symbol, targetPrice, condition } = req.body;

    // Validation
    if (!symbol || typeof symbol !== 'string') {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    if (!targetPrice || typeof targetPrice !== 'number' || targetPrice <= 0) {
      return res.status(400).json({ error: 'Target price must be a positive number' });
    }

    if (!condition || !['ABOVE', 'BELOW'].includes(condition)) {
      return res.status(400).json({ error: 'Condition must be ABOVE or BELOW' });
    }

    // Normalize symbol
    const normalizedSymbol = symbol.toUpperCase().trim();
    if (!/^[A-Z0-9]+$/.test(normalizedSymbol)) {
      return res.status(400).json({ error: 'Invalid symbol format' });
    }

    const db = getDb();
    const alertRef = db.collection('priceAlerts').doc();

    const alertData = {
      userId: req.uid,
      symbol: normalizedSymbol,
      targetPrice,
      condition,
      triggered: false,
      createdAt: FieldValue.serverTimestamp(),
    };

    await alertRef.set(alertData);

    res.json({
      id: alertRef.id,
      ...alertData,
      createdAt: new Date(), // Return current date for immediate display
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /alerts/:alertId
 * Delete a price alert (with ownership verification)
 */
alertsRouter.delete('/:alertId', async (req, res, next) => {
  try {
    const { alertId } = req.params;

    const db = getDb();
    const alertRef = db.doc(`priceAlerts/${alertId}`);

    // Check if exists and verify ownership
    const alertDoc = await alertRef.get();
    if (!alertDoc.exists) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    const alertData = alertDoc.data();
    if (alertData.userId !== req.uid) {
      return res.status(403).json({ error: 'Unauthorized to delete this alert' });
    }

    await alertRef.delete();

    res.json({ ok: true, alertId });
  } catch (error) {
    next(error);
  }
});
