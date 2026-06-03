import { Router } from 'express';
import YahooFinance from 'yahoo-finance2';
import { SYMBOL_MAP, STOCK_METADATA } from '../lib/symbols.js';

const yahooFinance = new YahooFinance();
export const stocksRouter = Router();

stocksRouter.get('/', async (req, res) => {
  try {
    const symbolsToFetch = Object.values(SYMBOL_MAP);
    
    // Fetch everything in one batch
    const quotes = await yahooFinance.quote(symbolsToFetch);

    const stocks = Object.keys(STOCK_METADATA).map(symbol => {
      const yahooSym = SYMBOL_MAP[symbol];
      const quote = quotes.find(q => q.symbol === yahooSym);
      return {
        symbol,
        ...STOCK_METADATA[symbol],
        market: 'NSE',
        id: symbol.toLowerCase(),
        price: quote?.regularMarketPrice || 0,
        previousClose: quote?.regularMarketPreviousClose || quote?.regularMarketPrice || 0, 
        volume: quote?.regularMarketVolume ? (quote.regularMarketVolume / 1000000).toFixed(1) + 'M' : '1.2M'
      };
    });
    res.json(stocks);
  } catch (err) {
    console.error('Failed to fetch stock metadata quotes:', err);
    res.json(Object.keys(STOCK_METADATA).map(symbol => ({ symbol, ...STOCK_METADATA[symbol], market: 'NSE', id: symbol.toLowerCase(), price: 0, previousClose: 0, volume: '--' })));
  }
});

stocksRouter.get('/:symbol/chart', async (req, res) => {
  try {
    const localSymbol = req.params.symbol.toUpperCase();
    const yahooSymbol = SYMBOL_MAP[localSymbol] || `${localSymbol}.NS`;
    const { timeframe = '1D' } = req.query;

    let period1;
    let interval;
    const now = new Date();

    switch (timeframe) {
      case '1W': period1 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); interval = '15m'; break;
      case '1M': period1 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); interval = '1d'; break;
      case '1Y': period1 = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000); interval = '1wk'; break;
      case 'ALL': period1 = new Date(now.getTime() - 5 * 365 * 24 * 60 * 60 * 1000); interval = '1mo'; break;
      case '1D':
      default:
        // Changed from 3 days to 7 days to ensure chart data exists over long holiday weekends
        period1 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        interval = '5m';
        break;
    }

    const result = await yahooFinance.chart(yahooSymbol, { period1, interval });
    res.json(result);
  } catch (err) {
    console.error('Chart fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch chart data' });
  }
});