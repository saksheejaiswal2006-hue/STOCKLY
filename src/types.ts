export interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  market: 'BSE' | 'NSE';
  sector?: string;
  category?: 'Large Cap' | 'Mid Cap' | 'Small Cap';
  previousClose?: number;
  volume?: string;
  marketCap?: string;
  peRatio?: string;
}

export type OrderType = 'MARKET' | 'LIMIT';
export type OrderStatus = 'PENDING' | 'EXECUTED' | 'CANCELLED';
export type Side = 'BUY' | 'SELL';

export interface Order {
  id: string;
  userId: string;
  symbol: string;
  name?: string;
  type: OrderType;
  side: Side;
  status: OrderStatus;
  limitPrice?: number;
  qty: number;
  filledQty: number;
  price: number;
  cost?: number;
  timestamp: any;
}

export interface Holding {
  symbol: string;
  qty: number;
  avgPrice: number;
}

export interface IPO {
  id: string;
  name: string;
  symbol: string;
  priceBand: string;
  minInvestment: number;
  lotSize: number;
  subscription: string;
  status: 'OPEN' | 'UPCOMING' | 'CLOSED' | 'DRAFT';
  closing?: string;
  day?: number;
  estSize?: string;
}

export interface Trader {
  id: string;
  rank: number;
  name: string;
  profitPercent: number;
  pnl: number;
  avatar: string;
  isMe?: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: any;
  type: 'ORDER' | 'IPO' | 'PRICE_ALERT' | 'SYSTEM';
  read: boolean;
}

export interface Quiz {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface AcademyModule {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  videoUrl?: string;
  quizzes: Quiz[];
}

export type Screen = 'ONBOARDING' | 'HOME' | 'MARKETS' | 'ORDERS' | 'PORTFOLIO' | 'WATCHLIST' | 'IPO' | 'LEADERBOARD' | 'ACADEMY' | 'DETAIL' | 'SEARCH' | 'NOTIFICATIONS' | 'PROFILE' | 'ALERTS';
