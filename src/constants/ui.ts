import type { Screen } from '../types';

export const LOADING_TEXTS = {
  home: 'Waking Up Systems...',
  portfolio: 'Accessing Ledger...',
  markets: 'Scanning Markets...',
  notifications: 'Syncing Alerts...',
  academy: 'Loading Neural Modules...',
  ipo: 'Accessing IPO Vault...',
  leaderboard: 'Scanning Global Rankings...',
  orders: 'Syncing Order Book...',
  alerts: 'Scanning Alert Matrix...',
  ai: 'Crunching Market Data...',
  default: 'Accessing Neural Link...',
};

export const NAV_TABS = [
  { id: 'HOME' as Screen, label: 'Home', color: '#00FF41' },
  { id: 'MARKETS' as Screen, label: 'Markets', color: '#2792ff' },
  { id: 'ORDERS' as Screen, label: 'Orders', color: '#00D2FF' },
  { id: 'PORTFOLIO' as Screen, label: 'Folio', color: '#facc15' },
  { id: 'ACADEMY' as Screen, label: 'Learn', color: '#FF9500' },
];

export const HOME_QUICK_ACTIONS = [
  { label: 'Markets', screen: 'MARKETS' as Screen, color: '#2792ff' },
  { label: 'IPO Hub', screen: 'IPO' as Screen, color: '#FF00FF' },
  { label: 'Leaderboard', screen: 'LEADERBOARD' as Screen, color: '#FF9500' },
  { label: 'Trade Log', screen: 'ORDERS' as Screen, color: '#00D2FF' },
];

export const MARKET_INDICES = [
  { label: 'Nifty 50', value: '22,450.20', change: '+1.2%', color: '#00FF41' },
  { label: 'Sensex', value: '73,920.45', change: '+0.8%', color: '#00FF41' },
  { label: 'Bank Nifty', value: '47,810.10', change: '-0.3%', color: '#FF3B30' },
  { label: 'Nifty IT', value: '35,420.00', change: '+2.1%', color: '#00FF41' },
];

export const MARKET_TABS = [
  { id: 'GAINERS', label: 'Top Gainers' },
  { id: 'LOSERS', label: 'Top Losers' },
  { id: 'VOLUME', label: 'High Volume' },
  { id: 'SECTORS', label: 'Sectors' },
];

export const SECTORS = [
  { name: 'IT', stocks: '12 Stocks', trend: '+2.4%', color: '#00FF41' },
  { name: 'Banking', stocks: '8 Stocks', trend: '-0.8%', color: '#FF3B30' },
  { name: 'Pharma', stocks: '15 Stocks', trend: '+1.1%', color: '#00FF41' },
  { name: 'Energy', stocks: '10 Stocks', trend: '+0.5%', color: '#00FF41' },
];

export const STOCK_STAT_CARDS = [
  { label: 'Open', color: '#939393' },
  { label: 'High', color: '#00FF41' },
  { label: 'Low', color: '#FF3B30' },
  { label: 'Volume', color: '#939393' },
  { label: 'Mkt Cap', colSpan: 2 },
  { label: 'P/E Ratio', colSpan: 2 },
];

export const CHART_TIMEFRAMES = ['1D', '1W', '1M', '1Y', 'ALL'];

export const STOCK_TAGS = ['Technology', 'Large Cap', 'Bluechip'];

export const PROFILE_SECTIONS = [
  {
    title: 'Experience',
    items: [
      { label: 'Trading Level', value: 'Level 14' },
      { label: 'Achievements', value: '8 Unlocked' },
      { label: 'Daily Streak', value: '12 Days' },
    ],
  },
  {
    title: 'Security',
    items: [
      { label: '2-Factor Auth', value: 'Enabled' },
      { label: 'Connected Devices', value: '1 Active' },
      { label: 'Privacy Policy' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Help Center' },
      { label: 'Notification Settings' },
    ],
  },
];

export const APP_VERSION = 'Stockly v2.4.0 (Enterprise)';
export const DAY_PNL_TEXT = '+₹1,240.20 (1.2%)';
export const DEMO_PROFIT_TEXT = '+₹12,450.50';
export const DEMO_RANK_TEXT = '#142';
export const ACADEMY_DEFAULT_DURATION = '12 Mins';
export const ACADEMY_DEFAULT_QUIZ_COUNT = '2 Questions';

export const ACADEMY_LEVEL_TABS = ['ALL', 'Beginner', 'Intermediate', 'Advanced'] as const;

export const ACADEMY_LEVEL_COLORS: Record<string, string> = {
  ALL: '#00FF41',
  Beginner: '#FF9500',
  Intermediate: '#FF00FF',
  Advanced: '#00D2FF',
};

export const LEADERBOARD_TABS = [
  { id: 'WEEKLY', label: 'Weekly' },
  { id: 'MONTHLY', label: 'Monthly' },
  { id: 'ALL TIME', label: 'All Time' },
];
