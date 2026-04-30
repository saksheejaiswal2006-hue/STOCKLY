import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();

const SYMBOL_MAP = {
  RELIANCE: 'RELIANCE.NS',
  TCS: 'TCS.NS',
  HDFC: 'HDFCBANK.NS',
  INFY: 'INFY.NS',
  ICICI: 'ICICIBANK.NS',
  BHARTIARTL: 'BHARTIARTL.NS',
  SBIN: 'SBIN.NS',
  BAJFINANCE: 'BAJFINANCE.NS',
  WIPRO: 'WIPRO.NS',
  ITC: 'ITC.NS',
  LT: 'LT.NS',
  ADANIENT: 'ADANIENT.NS',
  KOTAKBANK: 'KOTAKBANK.NS',
  AXISBANK: 'AXISBANK.NS',
  ASIANPAINT: 'ASIANPAINT.NS',
  MARUTI: 'MARUTI.NS',
  SUNPHARMA: 'SUNPHARMA.NS',
  TITAN: 'TITAN.NS',
  ULTRACEMCO: 'ULTRACEMCO.NS',
  HCLTECH: 'HCLTECH.NS',
};

const BASE_PRICES = {
  RELIANCE: 2845.20, TCS: 3420.75, HDFC: 1650.00,
  INFY: 1520.00, ICICI: 1050.25, BHARTIARTL: 1120.00,
  SBIN: 750.45, BAJFINANCE: 6800.00, WIPRO: 480.20,
  ITC: 410.50, LT: 3200.00, ADANIENT: 3100.00,
  KOTAKBANK: 1750.00, AXISBANK: 1050.00, ASIANPAINT: 2900.00,
  MARUTI: 11500.00, SUNPHARMA: 1500.00, TITAN: 3600.00,
  ULTRACEMCO: 9800.00, HCLTECH: 1450.00,
};

let live = { ...BASE_PRICES };

// Fetch initial real prices
async function fetchRealPrices() {
  try {
    const symbols = Object.values(SYMBOL_MAP);
    const results = await yahooFinance.quote(symbols);
    
    const newPrices = {};
    results.forEach(quote => {
      // Find the original symbol key
      const originalSym = Object.keys(SYMBOL_MAP).find(key => SYMBOL_MAP[key] === quote.symbol);
      if (originalSym) {
        newPrices[originalSym] = quote.regularMarketPrice;
      }
    });
    
    live = { ...live, ...newPrices };
    console.log('Real-time prices synced from Yahoo Finance');
  } catch (err) {
    console.error('Failed to fetch real prices, falling back to simulation:', err.message);
  }
}

// Initial fetch
fetchRealPrices();

// Periodically sync with real data (every 1 minute to avoid rate limits)
setInterval(fetchRealPrices, 60000);

function isMarketOpen() {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + istOffset);
  
  const day = istTime.getDay(); // 0 = Sun, 6 = Sat
  const hour = istTime.getHours();
  const minute = istTime.getMinutes();
  
  // Weekend check
  if (day === 0 || day === 6) return false;
  
  // Time check (9:15 AM to 3:30 PM IST)
  const timeInMinutes = hour * 60 + minute;
  const openTime = 9 * 60 + 15;
  const closeTime = 15 * 60 + 30;
  
  return timeInMinutes >= openTime && timeInMinutes <= closeTime;
}

function jitter(price) {
  // If market is closed, we don't jitter (stay at last closing price)
  if (!isMarketOpen()) return price;
  
  // We still use jitter between real-time syncs to keep the UI "live"
  return +(price * (1 + (Math.random() - 0.5) * 0.0005)).toFixed(2);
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
