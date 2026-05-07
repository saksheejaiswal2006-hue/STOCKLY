/**
 * Server Configuration
 * All configurable values in one place - no hardcoding!
 */

export const SERVER_CONFIG = {
  PORT: process.env.PORT || 4000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // CORS Configuration
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://localhost:5173'],
  
  // API Keys
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  ALPHA_VANTAGE_API_KEY: process.env.ALPHA_VANTAGE_API_KEY,
  
  // Firebase
  GOOGLE_APPLICATION_CREDENTIALS: process.env.GOOGLE_APPLICATION_CREDENTIALS || './serviceAccountKey.json',
  
  // ML Service
  ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://localhost:8000',
  
  // Redis
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
};

export const TRADING_CONFIG = {
  // Initial balance for new users
  INITIAL_BALANCE: Number(process.env.INITIAL_BALANCE) || 100_000,
  
  // Demo mode configuration
  DEMO_USER_ID: process.env.DEMO_USER_ID || 'demo-user',
  DEMO_TOKEN: process.env.DEMO_TOKEN || 'demo-token',
  DEMO_USER_NAME: process.env.DEMO_USER_NAME || 'Guest Trader',
  DEMO_USER_EMAIL: process.env.DEMO_USER_EMAIL || 'guest@stockly.io',
  DEMO_PROFIT: Number(process.env.DEMO_PROFIT) || 12450.50,
};

export const RATE_LIMITS = {
  // General rate limit
  GENERAL_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  GENERAL_MAX_REQUESTS: Number(process.env.RATE_LIMIT_MAX) || 100,
  
  // Trade rate limit
  TRADE_WINDOW_MS: Number(process.env.TRADE_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  TRADE_MAX_REQUESTS: Number(process.env.TRADE_RATE_LIMIT_MAX) || 50,
  
  // AI rate limit
  AI_WINDOW_MS: Number(process.env.AI_RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 minute
  AI_MAX_REQUESTS: Number(process.env.AI_RATE_LIMIT_MAX) || 10,
};

// Demo mock data
export const DEMO_MOCK_DATA = {
  WATCHLIST: [
    { symbol: 'AAPL', addedAt: new Date() },
    { symbol: 'TSLA', addedAt: new Date() },
  ],
  HOLDINGS: [
    { symbol: 'AAPL', qty: 10, avgPrice: 150.00 },
    { symbol: 'TSLA', qty: 5, avgPrice: 245.00 },
    { symbol: 'GOOGL', qty: 3, avgPrice: 140.00 },
  ],
};
