import { Router } from 'express';
import { getWallet, getHoldings, ensureUser } from '../lib/users.js';
import { getPrice } from '../lib/prices.js';

export const portfolioRouter = Router();

portfolioRouter.get('/', async (req, res, next) => {
  try {
    await ensureUser(req.uid);
    const [wallet, holdings] = await Promise.all([
      getWallet(req.uid),
      getHoldings(req.uid),
    ]);

    const enriched = holdings.map(h => {
      const ltp = getPrice(h.symbol) || h.avgPrice;
      const qty = h.qty || h.shares || 0;
      const value = +(ltp * qty).toFixed(2);
      const pnl = +((ltp - h.avgPrice) * qty).toFixed(2);
      return { ...h, qty, ltp, value, pnl };
    });

    const portfolioValue = enriched.reduce((s, h) => s + h.value, 0);
    const totalPnl = enriched.reduce((s, h) => s + h.pnl, 0);
    const realizedPnl = wallet.realizedPnl || 0;
    const totalInvestment = enriched.reduce((s, h) => s + h.qty * h.avgPrice, 0);

    res.json({
      balance: wallet.balance,
      portfolioValue: +portfolioValue.toFixed(2),
      totalValue: +(wallet.balance + portfolioValue).toFixed(2),
      totalPnl: +totalPnl.toFixed(2),
      unrealizedPnl: +totalPnl.toFixed(2),
      realizedPnl: +realizedPnl.toFixed(2),
      totalInvestment: +totalInvestment.toFixed(2),
      holdings: enriched,
    });
  } catch (e) {
    next(e);
  }
});
