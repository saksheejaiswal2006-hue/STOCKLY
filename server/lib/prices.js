import { SERVER_CONFIG } from '../config.js';

// Symbol mapping for Indian stocks (NSE)
const SYMBOL_MAP = {
  RELIANCE: 'RELIANCE.BSE',
  TCS: 'TCS.BSE',
  HDFC: 'HDFCBANK.BSE',
  INFY: 'INFY.BSE',
  ICICI: 'ICICIBANK.BSE',
  BHARTIARTL: 'BHARTIARTL.BSE',
  SBIN: 'SBIN.BSE',
  BAJFINANCE: 'BAJFINANCE.BSE',
  WIPRO: 'WIPRO.BSE',
  ITC: 'ITC.BSE',
  LT: 'LT.BSE',
};

// Base prices as fallback
const BASE_PRICES = {
  RELIANCE: 2845.20,
  TCS: 3420.75,
  HDFC: 1650.00,
  INFY: 1520.00,
  ICICI: 1050.25,
  BHARTIARTL: 1120.00,
  SBIN: 750.45,
  BAJFINANCE: 6800.00,
  WIPRO: 480.20,
  ITC: 410.50,
  LT: 3200.00,
};

let live = { ...BASE_PRICES };
let lastFetchTime = 0;
const FETCH_INTERVAL = 60000; // 1 minute (Alpha Vantage free tier: 5 API calls/min, 500/day)

/**
 * Fetch real-time quote from Alpha Vantage
 * @param {string} symbol - Stock symbol
 * @returns {Promise<number|null>} - Current price or null
 */
async function fetchAlphaVantageQuote(symbol) {
  const apiKey = SERVER_CONFIG.ALPHA_VANTAGE_API_KEY;
  
  if (!apiKey || apiKey === 'your_alpha_vantage_api_key_here') {
    return null;
  }

  try {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data['Global Quote'] && data['Global Quote']['05. price']) {
      return parseFloat(data['Global Quote']['05. price']);
    }

    // Check for rate limit or error
    if (data.Note || data.Information) {
      console.warn(`Alpha Vantage API limit: ${data.Note || data.Information}`);
    }

    return null;
  } catch (err) {
    console.error(`Failed to fetch ${symbol} from Alpha Vantage:`, err.message);
    return null;
  }
}

/**
 * Fetch real prices for all symbols
 * Uses rate limiting to stay within Alpha Vantage free tier limits
 */
async function fetchRealPrices() {
  const now = Date.now();
  
  // Rate limiting: don't fetch more than once per minute
  if (now - lastFetchTime < FETCH_INTERVAL) {
    return;
  }

  lastFetchTime = now;

  try {
    const symbols = Object.keys(SYMBOL_MAP);
    let successCount = 0;

    // Fetch prices sequentially with delay to avoid rate limits
    // Free tier: 5 calls/min, so we space them out
    for (let i = 0; i < symbols.length; i++) {
      const symbol = symbols[i];
      const mappedSymbol = SYMBOL_MAP[symbol];

      // Add delay between requests (12 seconds = 5 requests/minute)
      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 12000));
      }

      const price = await fetchAlphaVantageQuote(mappedSymbol);
      
      if (price !== null) {
        live[symbol] = price;
        successCount++;
        console.log(`✓ ${symbol}: ₹${price.toFixed(2)}`);
      }
    }

    if (successCount > 0) {
      console.log(`Real-time prices synced from Alpha Vantage (${successCount}/${symbols.length})`);
    } else {
      console.log('Using simulated prices (Alpha Vantage API unavailable)');
    }
  } catch (err) {
    console.error('Failed to fetch real prices:', err.message);
  }
}

/**
 * Check if Indian stock market (NSE/BSE) is open
 * Market hours: 9:15 AM - 3:30 PM IST, Monday-Friday
 */
function isMarketOpen() {
  const now = new Date();
  
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + istOffset);
  
  const day = istTime.getDay(); // 0 = Sunday, 6 = Saturday
  const hour = istTime.getHours();
  const minute = istTime.getMinutes();
  
  // Weekend check
  if (day === 0 || day === 6) return false;
  
  // Time check (9:15 AM to 3:30 PM IST)
  const timeInMinutes = hour * 60 + minute;
  const openTime = 9 * 60 + 15;  // 9:15 AM
  const closeTime = 15 * 60 + 30; // 3:30 PM
  
  return timeInMinutes >= openTime && timeInMinutes <= closeTime;
}

/**
 * Apply small random jitter to prices for live feel
 * Only applies when market is open
 */
function jitter(price) {
  // If market is closed, don't jitter (stay at last closing price)
  if (!isMarketOpen()) return price;
  
  // Small jitter (±0.05%) to simulate live price movement between API calls
  return +(price * (1 + (Math.random() - 0.5) * 0.001)).toFixed(2);
}

/**
 * Tick prices - called periodically to update live prices
 * Returns all prices with market status
 */
export function tickPrices() {
  const marketOpen = isMarketOpen();
  
  // Apply jitter to all prices if market is open
  const jitteredPrices = {};
  for (const sym of Object.keys(live)) {
    jitteredPrices[sym] = jitter(live[sym]);
  }
  
  return { ...jitteredPrices, _marketOpen: marketOpen };
}

/**
 * Get price for a specific symbol
 */
export function getPrice(symbol) {
  return live[symbol.toUpperCase()] ?? null;
}

/**
 * Get all current prices
 */
export function getAllPrices() {
  return { ...live };
}

/**
 * Get list of all available symbols
 */
export function getSymbols() {
  return Object.keys(live);
}

// Initial fetch on startup
console.log('Initializing Alpha Vantage market data...');
fetchRealPrices().catch(err => {
  console.error('Initial price fetch failed:', err.message);
  console.log('Using base prices as fallback');
});

// Periodic sync with Alpha Vantage
// Note: Due to rate limits, full sync takes ~2 minutes for 11 stocks
// We'll do a full sync every 15 minutes
setInterval(() => {
  fetchRealPrices().catch(err => {
    console.error('Periodic price fetch failed:', err.message);
  });
}, 15 * 60 * 1000); // 15 minutes
