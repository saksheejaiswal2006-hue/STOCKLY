import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { initFirebase } from './lib/firebase.js';
import { authMiddleware } from './middleware/auth.js';
import { tradeRouter } from './routes/trade.js';
import { marketRouter, initMarketWS } from './routes/market.js';
import { portfolioRouter } from './routes/portfolio.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { stocksRouter } from './routes/stocks.js';
import { ipoRouter } from './routes/ipo.js';
import { academyRouter } from './routes/academy.js';
import { aiRouter } from './routes/ai.js';
import { watchlistRouter } from './routes/watchlist.js';
import { alertsRouter } from './routes/alerts.js';

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;

initFirebase();

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());

// Rate limiting middleware
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per minute
  message: { error: 'AI prediction rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const tradeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 trades per 15 minutes
  message: { error: 'Trade rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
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

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
});

initMarketWS(server);

server.listen(PORT, () => console.log(`Stockly API → http://localhost:${PORT}`));
