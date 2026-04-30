import { Router } from 'express';
import { WebSocketServer } from 'ws';
import { tickPrices, getAllPrices, getPrice } from '../lib/prices.js';
import { checkAlerts } from '../lib/alertsEngine.js';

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

  wss.on('connection', (ws, req) => {
    console.log(`New WebSocket connection from ${req.socket.remoteAddress}`);
    ws.send(JSON.stringify({ type: 'snapshot', data: getAllPrices() }));
    
    ws.on('close', () => console.log('WebSocket client disconnected'));
    ws.on('error', (err) => console.error('WebSocket error:', err));
  });

  setInterval(() => {
    const prices = tickPrices();
    const msg = JSON.stringify({ type: 'tick', data: prices });
    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(msg);
      }
    }
    // Background alert checking
    checkAlerts(prices).catch(err => console.error('Alerts check failed:', err));
  }, 2000);

  console.log('WebSocket → ws://localhost:{port}/ws/market');
}
