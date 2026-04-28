import { Router } from 'express';
import { WebSocketServer } from 'ws';
import { tickPrices, getAllPrices, getPrice } from '../lib/prices.js';

export const marketRouter = Router();

marketRouter.get('/prices', (_, res) => res.json(getAllPrices()));

marketRouter.get('/price/:symbol', (req, res) => {
  const p = getPrice(req.params.symbol);
  if (p === null) return res.status(404).json({ error: 'Unknown symbol' });
  res.json({ symbol: req.params.symbol.toUpperCase(), price: p });
});

let wss;

export function initMarketWS(server) {
  wss = new WebSocketServer({ server, path: '/ws/market' });

  wss.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'snapshot', data: getAllPrices() }));
    ws.on('error', () => {});
  });

  setInterval(() => {
    const prices = tickPrices();
    const msg = JSON.stringify({ type: 'tick', data: prices });
    for (const client of wss.clients) {
      if (client.readyState === 1) client.send(msg);
    }
  }, 2000);

  console.log('WebSocket → ws://localhost:{port}/ws/market');
}
