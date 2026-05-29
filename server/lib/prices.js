import YahooFinance from 'yahoo-finance2';
import { SYMBOL_MAP, BASE_PRICES } from './symbols.js';
import {
  PRICE_SYNC_INTERVAL_MS, JITTER_FACTOR,
  MARKET_OPEN_HOUR, MARKET_OPEN_MIN,
  MARKET_CLOSE_HOUR, MARKET_CLOSE_MIN, IST_OFFSET_MS
} from './config.js';

const yahooFinance = new YahooFinance();

let live = { ...BASE_PRICES };

async function fetchRealPrices() {
  try {
    const symbolsToFetch = Object.values(SYMBOL_MAP);
    
    // Yahoo Finance can fetch all quotes in a single, fast batch request
    const quotes = await yahooFinance.quote(symbolsToFetch);
    
    const newPrices = {};
    for (const quote of quotes) {
      // Reverse lookup our local symbol (e.g. HDFCBANK.NS -> HDFC)
      const localSymbol = Object.keys(SYMBOL_MAP).find(key => SYMBOL_MAP[key] === quote.symbol);
      if (localSymbol && quote.regularMarketPrice) {
        newPrices[localSymbol] = quote.regularMarketPrice;
      }
    }

    if (Object.keys(newPrices).length > 0) {
      live = { ...live, ...newPrices };
      console.log('Real-time prices successfully synced from Yahoo Finance');
    }
  } catch (err) {
    console.error('Failed to fetch real prices from Yahoo Finance:', err.message);
  }
}

// Initial fetch is instant now
fetchRealPrices();

setInterval(fetchRealPrices, PRICE_SYNC_INTERVAL_MS);

function isMarketOpen() {
  const now = new Date();
  const istTime = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + IST_OFFSET_MS);
  
  const day = istTime.getDay();
  const hour = istTime.getHours();
  const minute = istTime.getMinutes();
  
  if (day === 0 || day === 6) return false;
  
  const timeInMinutes = hour * 60 + minute;
  const openTime = MARKET_OPEN_HOUR * 60 + MARKET_OPEN_MIN;
  const closeTime = MARKET_CLOSE_HOUR * 60 + MARKET_CLOSE_MIN;
  
  return timeInMinutes >= openTime && timeInMinutes <= closeTime;
}

function jitter(price) {
  if (!isMarketOpen()) return price;
  return +(price * (1 + (Math.random() - 0.5) * JITTER_FACTOR)).toFixed(2);
}

export function tickPrices() {
  const isWebOpen = isMarketOpen();
  for (const sym of Object.keys(live)) {
    live[sym] = jitter(live[sym]);
  }
  return { ...live, _marketOpen: isWebOpen };
}

export function getPrice(symbol) {
  return live[symbol.toUpperCase()] ?? null;
}

export function getAllPrices() {
  return { ...live, _marketOpen: isMarketOpen() };
}

export function getSymbols() {
  return Object.keys(live);
}