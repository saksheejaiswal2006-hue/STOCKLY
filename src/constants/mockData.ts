import { Stock, Holding, IPO, Trader } from '../types';

export const STOCKS: Stock[] = [
  { id: '1', symbol: 'RELIANCE', name: 'Reliance Industries', price: 2845.20, change: 35.10, changePercent: 1.24, market: 'NSE', category: 'Large Cap', volume: '1.2M', marketCap: '₹10.2T', peRatio: '24.5' },
  { id: '2', symbol: 'TCS', name: 'Tata Consultancy Services', price: 3420.75, change: -29.05, changePercent: -0.85, market: 'NSE', category: 'Large Cap', volume: '800K', marketCap: '₹12.5T', peRatio: '32.1' },
  { id: '3', symbol: 'HDFC', name: 'HDFC Bank', price: 1650.00, change: 33.95, changePercent: 2.10, market: 'NSE', category: 'Large Cap', volume: '4.5M', marketCap: '₹9.4T', peRatio: '18.2' },
  { id: '4', symbol: 'INFY', name: 'Infosys', price: 1520.00, change: 120.50, changePercent: 8.57, market: 'NSE', category: 'Large Cap', volume: '2.1M', marketCap: '₹6.2T', peRatio: '28.4' },
  { id: '5', symbol: 'ICICI', name: 'ICICI Bank', price: 1050.25, change: 5.20, changePercent: 0.50, market: 'NSE', category: 'Large Cap', volume: '3.2M', marketCap: '₹7.1T', peRatio: '20.6' },
  { id: '6', symbol: 'BHARTIARTL', name: 'Bharti Airtel', price: 1120.00, change: 12.40, changePercent: 1.12, market: 'NSE', category: 'Large Cap' },
  { id: '7', symbol: 'SBIN', name: 'State Bank of India', price: 750.45, change: -4.30, changePercent: -0.57, market: 'NSE', category: 'Large Cap' },
  { id: '8', symbol: 'BAJFINANCE', name: 'Bajaj Finance', price: 6800.00, change: 45.00, changePercent: 0.67, market: 'NSE', category: 'Large Cap' },
  { id: '9', symbol: 'WIPRO', name: 'Wipro', price: 480.20, change: -2.10, changePercent: -0.44, market: 'NSE', category: 'Large Cap' },
  { id: '10', symbol: 'ITC', name: 'ITC Limited', price: 410.50, change: 1.20, changePercent: 0.29, market: 'NSE', category: 'Large Cap' },
  { id: '11', symbol: 'LT', name: 'Larsen & Toubro', price: 3200.00, change: 15.00, changePercent: 0.47, market: 'NSE', category: 'Large Cap' },
];

export const HOLDINGS: Holding[] = [
  { symbol: 'RELIANCE', qty: 10, avgPrice: 2500 },
  { symbol: 'TCS', qty: 5, avgPrice: 3200 },
  { symbol: 'HDFC', qty: 20, avgPrice: 1650 },
  { symbol: 'INFY', qty: 15, avgPrice: 1400 },
];

export const IPOS: IPO[] = [
  { id: '1', name: 'Nexus Quantum Computing', symbol: 'NQC.NS', priceBand: '₹1,250 - ₹1,300', minInvestment: 18200, lotSize: 14, subscription: '14.2x', status: 'OPEN', closing: 'Today' },
  { id: '2', name: 'Aero Dynamics Ltd.', symbol: 'AERO.NS', priceBand: '₹450 - ₹475', minInvestment: 14250, lotSize: 30, subscription: '0.8x', status: 'OPEN', day: 2 },
  { id: '3', name: 'EcoEnergy Solutions', symbol: 'ECO.NS', priceBand: '-', minInvestment: 0, lotSize: 0, subscription: '-', status: 'UPCOMING', estSize: '₹2,400 Cr' },
  { id: '4', name: 'Global Logistics Inc', symbol: 'GLI.NS', priceBand: '-', minInvestment: 0, lotSize: 0, subscription: '-', status: 'UPCOMING', estSize: '₹850 Cr' },
];

export const TRADERS: Trader[] = [
  { id: '1', rank: 1, name: 'TradingQueen', profitPercent: 512.4, pnl: 450000, avatar: 'https://github.com/shadcn.png' },
  { id: '2', rank: 2, name: 'Alex99', profitPercent: 342.1, pnl: 280000, avatar: 'https://github.com/shadcn.png' },
  { id: '3', rank: 3, name: 'BullRunner', profitPercent: 289.0, pnl: 150000, avatar: 'https://github.com/shadcn.png' },
  { id: '4', rank: 4, name: 'OptionSniper', profitPercent: 245.1, pnl: 124500, avatar: 'https://github.com/shadcn.png' },
  { id: '5', rank: 5, name: 'CryptoKing', profitPercent: 210.5, pnl: 89200, avatar: 'https://github.com/shadcn.png' },
  { id: 'my', rank: 142, name: 'You', profitPercent: 42.8, pnl: 4280, avatar: 'https://github.com/shadcn.png', isMe: true },
];

export const DEMO_WATCHLIST_ITEMS = [
  { symbol: 'RELIANCE', addedAt: new Date() },
  { symbol: 'INFY', addedAt: new Date() },
  { symbol: 'TCS', addedAt: new Date() },
  { symbol: 'HDFC', addedAt: new Date() },
];

export const DEMO_NOTIFICATIONS = [
  { id: '1', userId: 'demo-user-shashwat', title: 'Order Executed', message: 'Your order for RELIANCE has been executed', timestamp: { toDate: () => new Date() }, type: 'ORDER' as const, read: false },
  { id: '2', userId: 'demo-user-shashwat', title: 'IPO Allotment', message: 'You have been allotted shares in Nexus Quantum Computing IPO', timestamp: { toDate: () => new Date() }, type: 'IPO' as const, read: true },
];

export const DEMO_ORDERS = [
  { id: 'demo-1', userId: 'demo-user-shashwat', symbol: 'AAPL', type: 'MARKET' as const, side: 'BUY' as const, status: 'EXECUTED' as const, qty: 10, filledQty: 10, limitPrice: undefined, price: 150.00, timestamp: { toDate: () => new Date() } },
  { id: 'demo-2', userId: 'demo-user-shashwat', symbol: 'TSLA', type: 'LIMIT' as const, side: 'SELL' as const, status: 'PENDING' as const, qty: 5, filledQty: 0, limitPrice: 220.00, price: 200.00, timestamp: { toDate: () => new Date() } },
];

export const DEMO_ALERTS = [
  { id: 'a1', userId: 'demo-user-shashwat', symbol: 'RELIANCE', targetPrice: 3000, condition: 'ABOVE' as const, triggered: false, createdAt: new Date() },
  { id: 'a2', userId: 'demo-user-shashwat', symbol: 'TCS', targetPrice: 3300, condition: 'BELOW' as const, triggered: false, createdAt: new Date() },
];

export const AVATAR_URL_TEMPLATE = 'https://api.dicebear.com/7.x/avataaars/svg?seed=${uid}';

export const INDEX_SYMBOL_MAP: Record<string, string> = {
  NIFTY50: '^NSEI',
  SENSEX: '^BSESN',
  BANKNIFTY: '^NSEBANK',
  NIFTYIT: '^CNXIT',
};
