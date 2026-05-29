import { getAuth } from '../lib/firebase.js';

export async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });

  const token = header.split(' ')[1];

  // Demo bypass for local development/testing
  if (token === 'demo-token') {
    req.uid = 'demo-user-shashwat';
    req.user = { uid: 'demo-user-shashwat', name: 'Guest Trader', email: 'guest@stockly.io' };
    return next();
  }

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.uid = decoded.uid;
    req.user = decoded;
    next();
  } catch (err) {
    console.error('verifyIdToken failed:', err);
    res.status(401).json({ error: 'Invalid token' });
  }
}
