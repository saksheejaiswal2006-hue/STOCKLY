import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUp,
  ArrowDown,
  TrendingUp,
  Bookmark,
  Rocket,
  FileText,
  ChevronRight,
  BookOpen,
  Trophy,
  Activity,
  Zap,
  Globe
} from 'lucide-react';
import { STOCKS, LOADING_TEXTS, HOME_QUICK_ACTIONS, SPARKLINE_POINTS } from '../constants';
import { Stock } from '../types';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { useAuth } from '../services/AuthContext';
import { usePrice } from '../services/PriceContext';
import { apiClient } from '../services/apiClient';

function Sparkline({ color }: { color: string }) {
  const data = SPARKLINE_POINTS;

  return (
    <div className="w-16 h-8 opacity-50 group-hover:opacity-100 transition-opacity">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            fill="transparent"
            strokeWidth={2}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Home({ onSelectStock, onNavigate }: { onSelectStock: (stock: Stock) => void, onNavigate: (screen: any) => void }) {
  const { profile } = useAuth();
  const { stocks, getPrice, loading } = usePrice();
  const [livePortfolioValue, setLivePortfolioValue] = useState<number | null>(null);
  const [livePnL, setLivePnL] = useState<number>(0);
  const [liveBalance, setLiveBalance] = useState<number | null>(null);
  const refreshFnRef = useRef<(() => void) | null>(null);

  const fetchPortfolioSummary = useCallback(async () => {
    const response = await apiClient.getPortfolio();
    if (response.data) {
      const data = response.data;
      setLiveBalance(data.balance);
      let currentValue = 0;
      let totalInv = 0;
      data.holdings.forEach(h => {
        const price = getPrice(h.symbol) ?? h.ltp;
        currentValue += h.qty * price;
        totalInv += h.qty * h.avgPrice;
      });
      const totalVal = currentValue + data.balance;
      setLivePortfolioValue(totalVal);
      setLivePnL(currentValue - totalInv);
    }
  }, [getPrice]);

  useEffect(() => {
    if (profile) fetchPortfolioSummary();
  }, [profile]);

  useEffect(() => {
    refreshFnRef.current = fetchPortfolioSummary;
  }, [fetchPortfolioSummary]);

  useEffect(() => {
    const handler = () => refreshFnRef.current?.();
    window.addEventListener('tradeExecuted', handler);
    return () => window.removeEventListener('tradeExecuted', handler);
  }, []);

  const displayStocks = useMemo(() => stocks.slice(0, 6).map(meta => {
    const currentPrice = getPrice(meta.symbol) || meta.price || 0;
    const basePrice = meta.previousClose || meta.price;
    const rawChange = currentPrice - basePrice;
    const changePercent = basePrice > 0 ? (rawChange / basePrice) * 100 : 0;
    return {
      ...meta,
      price: currentPrice,
      change: Number(rawChange.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2))
    };
  }), [stocks, getPrice]);

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">{LOADING_TEXTS.home}</span>
      </div>
    );
  }

  const hasPortfolioData = livePortfolioValue !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-32"
    >
      <section className="card-surface p-6 bg-primary/5 border-primary/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none group-hover:scale-150 transition-transform duration-1000"></div>
        <div className="flex justify-between items-start mb-6 border-b border-outline/10 pb-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono text-primary uppercase tracking-[0.3em] font-bold">Total Portfolio Value</span>
            <div className="text-3xl font-bold tracking-tighter font-mono">
              {hasPortfolioData
                ? '₹' + livePortfolioValue!.toLocaleString('en-IN', { minimumFractionDigits: 2 })
                : <span className="text-on-surface-variant/50">Loading...</span>
              }
            </div>
            {hasPortfolioData && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[9px] font-mono text-on-surface-variant uppercase font-bold px-2 py-0.5 rounded bg-surface-container">Unrealized P&L</span>
                <span className={cn("text-[10px] font-mono font-black", livePnL >= 0 ? "text-primary" : "text-error")}>
                  {livePnL >= 0 ? '+' : ''}₹{Math.abs(livePnL).toLocaleString('en-IN')}
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Virtual Cash</span>
            <div className="font-mono text-on-surface flex items-center justify-end gap-1 font-bold text-sm">
               ₹{(liveBalance ?? profile?.balance ?? 100000).toLocaleString('en-IN')}
            </div>
            <div className="mt-2 flex items-center justify-end gap-2">
               <Zap className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 animate-pulse" />
               <span className="text-[8px] font-mono text-on-surface-variant uppercase tracking-widest">Neural Link Active</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => onNavigate('PORTFOLIO')} className="flex-grow bg-surface-container border border-outline/30 py-2.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest hover:bg-surface-container-high transition-all active:scale-95">Portfolio Info</button>
          <button onClick={() => onNavigate('ACADEMY')} className="flex-grow bg-primary text-black py-2.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest hover:bg-primary/90 transition-all active:scale-95 glow-green flex items-center justify-center gap-2">
            <BookOpen className="w-3.5 h-3.5" /> Start Learning
          </button>
        </div>
      </section>

      <section className="grid grid-cols-4 gap-3">
        {HOME_QUICK_ACTIONS.map((item, i) => {
          const Icon = i === 0 ? Activity : i === 1 ? Rocket : i === 2 ? Trophy : FileText;
          return (
          <button
            key={i}
            onClick={() => onNavigate(item.screen)}
            className="flex flex-col items-center gap-2 group transition-all"
          >
            <div className="w-14 h-14 bg-surface-container-low rounded-2xl flex items-center justify-center border border-outline/30 group-hover:border-primary/50 group-hover:bg-surface-container-high transition-all group-active:scale-90 overflow-hidden relative">
              <Icon className="w-6 h-6 transition-transform group-hover:scale-110" style={{ color: item.color }} />
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-[9px] uppercase font-bold tracking-tighter font-mono text-on-surface-variant group-hover:text-on-surface text-center leading-tight">
              {item.label}
            </span>
          </button>
        );})}
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-end border-b border-outline/20 pb-2">
          <div className="flex flex-col">
            <h3 className="text-xl font-bold text-on-surface tracking-tighter">Market Watch</h3>
            <span className="text-[9px] font-mono text-primary glow-green uppercase tracking-widest">Live NSE / BSE Feed</span>
          </div>
          <button onClick={() => onNavigate('MARKETS')} className="text-primary hover:glow-green text-[10px] font-mono uppercase tracking-widest font-bold flex items-center gap-1">
             View All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-2">
          {displayStocks.map((stock) => {
            const isUp = stock.change >= 0;
            return (
              <div
                key={stock.id}
                onClick={() => onSelectStock(stock as any)}
                className="card-surface p-4 flex justify-between items-center bg-surface-container-low/30 hover:bg-surface-container-low/60 border-outline/20 cursor-pointer group active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-4">
                   <div className={cn(
                     "w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg border",
                     isUp ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                   )}>
                     {stock.symbol[0]}
                   </div>
                   <div>
                    <div className="text-lg font-bold text-on-surface tracking-tight group-hover:text-primary transition-colors">{stock.symbol}</div>
                    <div className="text-[9px] text-on-surface-variant font-mono uppercase tracking-widest font-bold">{stock.market} / {stock.sector || 'EQUITY'}</div>
                   </div>
                </div>

                <section className="hidden md:block">
                  <Sparkline color={isUp ? '#00FF41' : '#FF3B30'} />
                </section>

                <div className="text-right">
                  <div className="font-mono text-on-surface font-bold tracking-tighter">₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  <div className={cn(
                    "font-mono text-[10px] mt-1 font-black px-2 py-0.5 rounded",
                    isUp ? "bg-primary/10 text-primary" : "bg-error/10 text-error"
                  )}>
                    {isUp ? '+' : ''}{stock.changePercent}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}
