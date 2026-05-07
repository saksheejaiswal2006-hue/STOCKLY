/**
 * Application Configuration
 * All configurable values in one place - no hardcoding!
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws/market',
  TIMEOUT: 30000, // 30 seconds
} as const;

// Demo Mode Configuration
export const DEMO_CONFIG = {
  ENABLED: import.meta.env.VITE_DEMO_MODE === 'true',
  USER_ID: import.meta.env.VITE_DEMO_USER_ID || 'demo-user',
  TOKEN: import.meta.env.VITE_DEMO_TOKEN || 'demo-token',
  USER_NAME: import.meta.env.VITE_DEMO_USER_NAME || 'Guest Trader',
  USER_EMAIL: import.meta.env.VITE_DEMO_USER_EMAIL || 'guest@stockly.io',
} as const;

// Trading Configuration
export const TRADING_CONFIG = {
  INITIAL_BALANCE: Number(import.meta.env.VITE_INITIAL_BALANCE) || 100000,
  DEMO_PROFIT: Number(import.meta.env.VITE_DEMO_PROFIT) || 12450.50,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  DEMO_MODE: 'stockly_demo',
  AUTH_TOKEN: 'auth_token',
} as const;

// Demo Mock Data
export const DEMO_MOCK_DATA = {
  WATCHLIST: [
    { symbol: 'AAPL', addedAt: new Date() },
    { symbol: 'TSLA', addedAt: new Date() },
  ],
  PRICE_ALERTS: [
    { 
      id: 'alert-1', 
      userId: DEMO_CONFIG.USER_ID, 
      symbol: 'RELIANCE', 
      targetPrice: 3000, 
      condition: 'ABOVE' as const, 
      triggered: true, 
      createdAt: new Date() 
    },
    { 
      id: 'alert-2', 
      userId: DEMO_CONFIG.USER_ID, 
      symbol: 'TCS', 
      targetPrice: 3300, 
      condition: 'BELOW' as const, 
      triggered: false, 
      createdAt: new Date() 
    },
  ],
  HOLDINGS: [
    { symbol: 'AAPL', qty: 10, avgPrice: 150.00 },
    { symbol: 'TSLA', qty: 5, avgPrice: 245.00 },
    { symbol: 'GOOGL', qty: 3, avgPrice: 140.00 },
  ],
} as const;
