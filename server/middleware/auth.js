import { getAuth } from '../lib/firebase.js';
import { TRADING_CONFIG } from '../config.js';

export async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });

  const token = header.split(' ')[1];

  // Demo bypass for local development/testing
  if (token === TRADING_CONFIG.DEMO_TOKEN) {
    req.uid = TRADING_CONFIG.DEMO_USER_ID;
    req.user = { 
      uid: TRADING_CONFIG.DEMO_USER_ID, 
      name: TRADING_CONFIG.DEMO_USER_NAME, 
      email: TRADING_CONFIG.DEMO_USER_EMAIL 
    };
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
