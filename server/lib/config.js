export const PORT = process.env.PORT || 4000;

export const DEFAULT_BALANCE = 100_000;
export const DEFAULT_PROFIT = 12450.50;
export const DEFAULT_RANK = 142;

export const PRICE_SYNC_INTERVAL_MS = 60000;
export const WS_BROADCAST_INTERVAL_MS = 4000;
export const JITTER_FACTOR = 0.0005;
export const LEADERBOARD_LIMIT = 50;

export const MARKET_OPEN_HOUR = 9;
export const MARKET_OPEN_MIN = 15;
export const MARKET_CLOSE_HOUR = 15;
export const MARKET_CLOSE_MIN = 30;
export const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export const RATE_LIMIT = {
  general: { windowMs: 15 * 60 * 1000, max: 100 },
  ai: { windowMs: 60 * 1000, max: 10 },
  trade: { windowMs: 15 * 60 * 1000, max: 50 },
};
