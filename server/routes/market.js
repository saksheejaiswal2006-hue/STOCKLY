import { Router } from 'express';
import { WebSocketServer } from 'ws';
import { tickPrices } from '../lib/prices.js';
import { WS_BROADCAST_INTERVAL_MS } from '../lib/config.js';

export const marketRouter = Router();

export function initMarketWS(server) {
  const wss = new WebSocketServer({ server, path: '/ws/market' });

  wss.on('connection', (ws) => {
    console.log('New client connected to Live Market stream');
  });

  setInterval(() => {
    if (wss.clients.size === 0) return;

    const priceData = tickPrices();

    const update = {
      type: 'tick',
      data: priceData,
    };

    wss.clients.forEach(client => {
      if (client.readyState === 1) client.send(JSON.stringify(update));
    });
  }, WS_BROADCAST_INTERVAL_MS);
}
