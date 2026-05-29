import { Router } from 'express';
import { getDb } from '../lib/firebase.js';
import { FieldValue } from 'firebase-admin/firestore';
import { authMiddleware } from '../middleware/auth.js';

export const academyRouter = Router();

// GET /api/academy - Fetch all modules
academyRouter.get('/', async (req, res, next) => {
  try {
    const db = getDb();
    if (!db) throw new Error('Firestore not initialized');
    
    const snapshot = await db.collection('academy').get();
    const modules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    console.log(`Fetched ${modules.length} academy modules`);
    res.json(modules);
  } catch (e) {
    console.warn('Falling back to simulated academy modules:', e.message);
    const mockModules = [
      {
        id: 'bas-1',
        title: 'Introduction to Stock Markets',
        level: 'Beginner',
        description: 'Master the fundamental concepts of equity markets, exchanges (NSE/BSE), and how public companies work.',
        videoUrl: 'https://www.youtube.com/embed/Xn7KWR9EOGQ',
        quizzes: [
          { id: 'q1', question: 'What is the primary role of a stock exchange?', options: ['Lending money', 'Platform for trading shares', 'Printing currency', 'Company management'], correctAnswer: 1 }
        ]
      },
      {
        id: 'tech-1',
        title: 'Candlestick Charting Basics',
        level: 'Intermediate',
        description: 'Learn to read price action, identify bullish/bearish markers, and understand OHLC data like a pro.',
        videoUrl: 'https://www.youtube.com/embed/miaGZZusRnE',
        quizzes: [
          { id: 'q3', question: 'What does a red candle indicate?', options: ['Price Up', 'Price Down', 'No Change', 'Market Closed'], correctAnswer: 1 }
        ]
      }
    ];
    res.json(mockModules);
  }
});

// GET /api/academy/progress - Fetch user progress (Authenticated)
academyRouter.get('/progress', authMiddleware, async (req, res, next) => {
  try {
    const db = getDb();
    if (!db) throw new Error('Firestore not initialized');
    const snapshot = await db.collection(`users/${req.uid}/progress`).get();
    const progress = snapshot.docs.map(doc => doc.id); // Array of completed module IDs
    res.json(progress);
  } catch (e) {
    console.warn('Falling back to empty progress:', e.message);
    res.json([]);
  }
});

// POST /api/academy/complete - Mark a module as completed (Authenticated)
academyRouter.post('/complete', authMiddleware, async (req, res, next) => {
  try {
    const { moduleId, score } = req.body;
    if (!moduleId) return res.status(400).json({ error: 'moduleId required' });

    const db = getDb();
    const progressRef = db.doc(`users/${req.uid}/progress/${moduleId}`);
    
    await progressRef.set({
      completedAt: FieldValue.serverTimestamp(),
      score: score || 0
    });

    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
