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
import { ipoRouter } from './routes/ipo.js';
import { aiRouter } from './routes/ai.js';
import { watchlistRouter } from './routes/watchlist.js';
import { alertsRouter } from './routes/alerts.js';
import { SERVER_CONFIG, RATE_LIMITS } from './config.js';

const app = express();
const server = http.createServer(app);

initFirebase();

// CORS configuration
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (SERVER_CONFIG.ALLOWED_ORIGINS.includes(origin)) {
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
  windowMs: RATE_LIMITS.GENERAL_WINDOW_MS,
  max: RATE_LIMITS.GENERAL_MAX_REQUESTS,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const aiLimiter = rateLimit({
  windowMs: RATE_LIMITS.AI_WINDOW_MS,
  max: RATE_LIMITS.AI_MAX_REQUESTS,
  message: { error: 'AI prediction rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const tradeLimiter = rateLimit({
  windowMs: RATE_LIMITS.TRADE_WINDOW_MS,
  max: RATE_LIMITS.TRADE_MAX_REQUESTS,
  message: { error: 'Trade rate limit exceeded, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/trade', tradeLimiter, authMiddleware, tradeRouter);
app.use('/portfolio', authMiddleware, portfolioRouter);
app.use('/leaderboard', leaderboardRouter);
app.use('/market', marketRouter);
app.use('/ipo', ipoRouter);
app.use('/ai', aiLimiter, authMiddleware, aiRouter);
app.use('/watchlist', authMiddleware, watchlistRouter);
app.use('/alerts', authMiddleware, alertsRouter);

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal error' });
});

initMarketWS(server);

server.listen(SERVER_CONFIG.PORT, () => console.log(`Stockly API → http://localhost:${SERVER_CONFIG.PORT}`));
