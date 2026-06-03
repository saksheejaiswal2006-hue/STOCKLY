import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { initFirebase } from './lib/firebase.js';
import { authMiddleware } from './middleware/auth.js';
import { tradeRouter } from './routes/trade.js';
import { PORT, RATE_LIMIT } from './lib/config.js';
import { marketRouter, initMarketWS } from './routes/market.js';
import { portfolioRouter } from './routes/portfolio.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { stocksRouter } from './routes/stocks.js';
import { ipoRouter } from './routes/ipo.js';
import { academyRouter } from './routes/academy.js';
import { aiRouter } from './routes/ai.js';
import { watchlistRouter } from './routes/watchlist.js';
import { alertsRouter } from './routes/alerts.js';
import { transactionsRouter } from './routes/transactions.js';

const app = express();
const server = http.createServer(app);


initFirebase();

// 1. FIX: Smarter CORS configuration for Android Capacitor & Network Devices
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : [];

const isLocalNetwork = (origin) => {
  if (!origin) return true; // Allow mobile apps / curl
  
  // Explicitly allow Android Capacitor origins
  if (origin === 'http://localhost' || origin === 'capacitor://localhost') return true;
  
  // Allow all local dev ports and network IPs (192.168.x.x, 10.x.x.x)
  if (origin.includes('localhost') || origin.includes('127.0.0.1') || origin.includes('10.0.2.2')) return true;
  if (origin.startsWith('http://192.168.') || origin.startsWith('http://10.')) return true;
  
  return allowedOrigins.includes(origin);
};

app.use(cors({
  origin: (origin, callback) => {
    if (isLocalNetwork(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS Blocked: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());

// Rate limiting middleware
const generalLimiter = rateLimit({
  ...RATE_LIMIT.general,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const aiLimiter = rateLimit({
  ...RATE_LIMIT.ai,
  message: { error: 'AI prediction rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const tradeLimiter = rateLimit({
  ...RATE_LIMIT.trade,
  message: { error: 'Trade rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Root Route
app.get('/', (req, res) => {
  res.send('Stockly API is running successfully! 🚀');
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/trade', tradeLimiter, authMiddleware, tradeRouter);
app.use('/portfolio', authMiddleware, portfolioRouter);
app.use('/leaderboard', leaderboardRouter);
app.use('/market', marketRouter);
app.use('/api/stocks', stocksRouter);
app.use('/ipo', ipoRouter);
app.use('/api/academy', academyRouter);
app.use('/ai', aiLimiter, authMiddleware, aiRouter);
app.use('/watchlist', authMiddleware, watchlistRouter);
app.use('/alerts', authMiddleware, alertsRouter);
app.use('/transactions', authMiddleware, transactionsRouter);

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
});

initMarketWS(server);

// 2. FIX: Bind to '0.0.0.0' so it accepts traffic from the Android Emulator
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Stockly API → http://0.0.0.0:${PORT}`);
});