import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';
import { authMiddleware } from '../middleware/auth.js';
import { createIPONotification } from '../lib/notifications.js';

export const ipoRouter = Router();

// GET /ipo - Fetch all IPOs from Firestore
ipoRouter.get('/', async (req, res, next) => {
  try {
    const db = getDb();
    const iposSnapshot = await db.collection('ipos').get();
    
    const ipos = iposSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    res.json(ipos);
  } catch (e) {
    next(e);
  }
});

// GET /ipo/:id - Fetch specific IPO by ID
ipoRouter.get('/:id', async (req, res, next) => {
  try {
    const db = getDb();
    const ipoDoc = await db.collection('ipos').doc(req.params.id).get();
    
    if (!ipoDoc.exists) {
      return res.status(404).json({ error: 'IPO not found' });
    }
    
    res.json({ id: ipoDoc.id, ...ipoDoc.data() });
  } catch (e) {
    next(e);
  }
});

// POST /ipo/apply - Apply for IPO (authenticated)
ipoRouter.post('/apply', authMiddleware, async (req, res, next) => {
  try {
    const { ipoId, lots } = req.body;
    
    // Validate input
    if (!ipoId || !lots || lots <= 0) {
      return res.status(400).json({ error: 'ipoId and lots > 0 required' });
    }

    const db = getDb();
    
    // Fetch IPO details from Firestore
    const ipoDoc = await db.collection('ipos').doc(ipoId).get();
    if (!ipoDoc.exists) {
      return res.status(404).json({ error: 'IPO not found' });
    }
    
    const ipo = ipoDoc.data();
    
    // Check if IPO is open for applications
    if (ipo.status !== 'OPEN') {
      return res.status(400).json({ error: 'IPO is not open for applications' });
    }

    // Calculate total amount (lots * lot size * price)
    // Using minInvest as the amount per lot (as per existing implementation)
    const amount = +(ipo.minInvest * lots).toFixed(2);
    
    const userRef = db.doc(`users/${req.uid}`);

    // Execute transaction: check balance, deduct amount, create application
    const result = await db.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      const user = userSnap.data();
      
      if (!user) {
        throw Object.assign(new Error('User not found'), { status: 404 });
      }
      
      if (user.balance < amount) {
        throw Object.assign(new Error('Insufficient balance'), { status: 400 });
      }

      // Deduct amount from user balance
      tx.update(userRef, { balance: +(user.balance - amount).toFixed(2) });

      // Create application document
      const appRef = db.collection('ipoApplications').doc();
      tx.set(appRef, {
        userId: req.uid,
        ipoId,
        lots,
        amount,
        status: 'PENDING',
        appliedAt: FieldValue.serverTimestamp(),
      });

      return { id: appRef.id, ipoId, lots, amount, status: 'PENDING' };
    });

    // Create notification for successful application (outside transaction)
    setImmediate(() => {
      createIPONotification(req.uid, ipo.name, lots, amount, result.id).catch(err => {
        console.error('Failed to create IPO notification:', err);
      });
    });

    res.json(result);
  } catch (e) {
    next(e);
  }
});
