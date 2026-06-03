import { STOCK_METADATA, BASE_PRICES } from './symbols.js';
import { DEFAULT_BALANCE } from './config.js';

const state = {
  balance: DEFAULT_BALANCE,
  holdings: {},
  transactions: [],
  realizedPnl: 0,
};

export function getDemoWallet() {
  return { balance: state.balance, totalProfit: state.realizedPnl, realizedPnl: state.realizedPnl };
}

export function getDemoHoldings() {
  return Object.entries(state.holdings).map(([symbol, h]) => ({
    symbol,
    qty: h.qty,
    avgPrice: h.avgPrice,
  }));
}

export function getDemoTransactions() {
  return [...state.transactions].reverse();
}

export function executeDemoTrade(uid, side, symbol, qty, price) {
  const cost = +(price * qty).toFixed(2);
  const holding = state.holdings[symbol];

  if (side === 'BUY') {
    if (state.balance < cost) {
      throw Object.assign(new Error('Insufficient balance'), { status: 400 });
    }
    state.balance = +(state.balance - cost).toFixed(2);
    const newQty = (holding?.qty || 0) + qty;
    const newAvg = holding
      ? +((holding.avgPrice * holding.qty + price * qty) / newQty).toFixed(2)
      : price;
    state.holdings[symbol] = { symbol, qty: newQty, avgPrice: newAvg };
  } else {
    if (!holding || holding.qty < qty) {
      throw Object.assign(new Error('Insufficient shares'), { status: 400 });
    }
    const oldQty = holding.qty;
    const realized = +((price - holding.avgPrice) * qty).toFixed(2);
    state.realizedPnl = +(state.realizedPnl + realized).toFixed(2);
    state.balance = +(state.balance + cost).toFixed(2);
    const newQty = oldQty - qty;
    if (newQty === 0) {
      delete state.holdings[symbol];
    } else {
      state.holdings[symbol] = { ...holding, qty: newQty };
    }
  }

  const name = STOCK_METADATA[symbol]?.name || symbol;
  const order = {
    id: `demo-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    userId: uid,
    symbol,
    name,
    side,
    type: 'MARKET',
    status: 'EXECUTED',
    qty,
    price,
    cost,
    timestamp: new Date().toISOString(),
  };
  state.transactions.push(order);

  return { ok: true, side, symbol, qty, price, cost, orderId: order.id };
}
