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
      const value = +(ltp * h.qty).toFixed(2);
      const pnl = +((ltp - h.avgPrice) * h.qty).toFixed(2);
      return { ...h, ltp, value, pnl };
    });

    const portfolioValue = enriched.reduce((s, h) => s + h.value, 0);
    const totalPnl = enriched.reduce((s, h) => s + h.pnl, 0);

    res.json({
      balance: wallet.balance,
      portfolioValue: +portfolioValue.toFixed(2),
      totalValue: +(wallet.balance + portfolioValue).toFixed(2),
      totalPnl: +totalPnl.toFixed(2),
      holdings: enriched,
    });
  } catch (e) {
    next(e);
  }
});
