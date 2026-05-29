import { Router } from 'express';
import { WebSocketServer } from 'ws';
import YahooFinance from 'yahoo-finance2';
import { SYMBOL_MAP } from '../lib/symbols.js';
import { WS_BROADCAST_INTERVAL_MS } from '../lib/config.js';

const yahooFinance = new YahooFinance();

export const marketRouter = Router();

export function initMarketWS(server) {
  const wss = new WebSocketServer({ server, path: '/ws/market' });

  wss.on('connection', (ws) => {
    console.log('✅ New client connected to Live Market stream');
  });

  setInterval(async () => {
    if (wss.clients.size === 0) return; 

    try {
      const symbolsToFetch = Object.values(SYMBOL_MAP);
      
      // FIX: Fetch all 20 symbols in ONE single request to avoid rate limits
      const quotes = await yahooFinance.quote(symbolsToFetch);

      const priceData = {};
      let isMarketOpen = false;
      const now = new Date();

      quotes.forEach(quote => {
        const localSym = Object.keys(SYMBOL_MAP).find(key => SYMBOL_MAP[key] === quote.symbol);
        
        // Ensure we actually got a valid price back
        if (localSym && quote.regularMarketPrice) {
          priceData[localSym] = quote.regularMarketPrice;
          
          if (quote.marketState === 'REGULAR' || quote.marketState === 'OPEN') {
             const lastTradeTime = quote.regularMarketTime ? new Date(quote.regularMarketTime) : new Date(0);
             if ((now - lastTradeTime) / 60000 < 15) {
               isMarketOpen = true;
             }
          }
        }
      });

      // Debug: Print the real fetched price to the terminal
      console.log(`[WS] Fetched ${Object.keys(priceData).length} real prices. Reliance: ₹${priceData['RELIANCE'] || 'N/A'}`);

      const update = {
        type: 'tick',
        data: {
          ...priceData,
          _marketOpen: isMarketOpen 
        }
      };

      wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(JSON.stringify(update));
      });

    } catch (err) {
      console.error('WebSocket Live Fetch Error:', err.message);
    }
  }, WS_BROADCAST_INTERVAL_MS); 
}