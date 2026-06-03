import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUp, ArrowDown, ListFilter, SortAsc, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from '../services/AuthContext';
import { apiClient, PortfolioData } from '../services/apiClient';
import { usePrice } from '../services/PriceContext';
import { LOADING_TEXTS } from '../constants';

const HISTORY_KEY = 'stockly_portfolio_history';

function loadHistory(): { time: string; value: number }[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveHistory(data: { time: string; value: number }[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(data.slice(-100)));
  } catch {}
}

export function Portfolio() {
  const { user } = useAuth();
  const { getPrice } = usePrice();
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [chartHistory, setChartHistory] = useState<{ time: string; value: number }[]>(() => loadHistory());

  const fetchPortfolio = useCallback(async (isRefresh = false) => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (isRefresh) setRefreshing(true);

    const response = await apiClient.getPortfolio();

    if (response.data) {
      setPortfolioData(response.data);
      setError(null);
      const now = new Date();
      const label = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      setChartHistory(prev => {
        const next = [...prev, { time: label, value: response.data!.totalValue }];
        saveHistory(next);
        return next;
      });
    } else if (response.error && loading) {
      setError(response.error);
    }
    setLoading(false);
    if (isRefresh) setTimeout(() => setRefreshing(false), 500);
  }, [user, loading]);

  useEffect(() => {
    fetchPortfolio();
    const interval = setInterval(() => fetchPortfolio(true), 10000);
    return () => clearInterval(interval);
  }, [fetchPortfolio]);

  useEffect(() => {
    const handler = () => fetchPortfolio(true);
    window.addEventListener('tradeExecuted', handler);
    return () => window.removeEventListener('tradeExecuted', handler);
  }, [fetchPortfolio]);

  const realTimeValues = useMemo(() => {
    if (!portfolioData) {
      return {
        currentPortfolioValue: 0,
        totalInvestment: 0,
        totalPnL: 0,
        unrealizedPnl: 0,
        balance: 0,
        realizedPnl: 0,
        totalValue: 0,
        totalReturnPercent: 0,
      };
    }

    let currentPortfolioValue = 0;
    let totalInvestment = 0;

    portfolioData.holdings.forEach(holding => {
      const currentPrice = getPrice(holding.symbol) ?? holding.ltp;
      currentPortfolioValue += holding.qty * currentPrice;
      totalInvestment += holding.qty * holding.avgPrice;
    });

    const unrealizedPnl = currentPortfolioValue - totalInvestment;
    const realizedPnl = portfolioData.realizedPnl || 0;
    const totalPnL = unrealizedPnl + realizedPnl;
    const totalValue = currentPortfolioValue + portfolioData.balance;
    const initialCapital = totalValue - totalPnL;
    const totalReturnPercent = initialCapital > 0 ? ((totalValue / initialCapital) - 1) * 100 : 0;

    return {
      currentPortfolioValue,
      totalInvestment,
      totalPnL,
      unrealizedPnl,
      balance: portfolioData.balance,
      realizedPnl,
      totalValue,
      totalReturnPercent,
    };
  }, [portfolioData, getPrice]);

  const { currentPortfolioValue, totalInvestment, totalPnL, unrealizedPnl, balance, realizedPnl, totalValue, totalReturnPercent } = realTimeValues;

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">{LOADING_TEXTS.portfolio}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <div className="space-y-2">
          <h3 className="font-mono text-sm font-bold text-on-surface">Failed to Load Portfolio</h3>
          <p className="font-mono text-xs text-on-surface-variant">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-mono text-xs uppercase tracking-wider hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <p className="font-mono text-sm text-on-surface-variant">Please sign in to view your portfolio</p>
      </div>
    );
  }

  const holdings = portfolioData?.holdings || [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-32"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tighter">Portfolio</h1>
        <button
          onClick={() => fetchPortfolio(true)}
          className="p-2 text-on-surface-variant hover:text-primary transition-colors"
        >
          <RefreshCw className={cn("w-5 h-5", refreshing && "animate-spin")} />
        </button>
      </div>

      <section className="grid grid-cols-2 gap-3">
        <div className="col-span-2 card-surface p-6 bg-primary/5 border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] font-mono text-primary uppercase tracking-[0.3em] font-bold mb-1">Total Portfolio Value</div>
              <div className="text-3xl md:text-4xl font-bold tracking-tighter mb-2 font-mono">
                ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className={cn("font-mono flex items-center gap-1 text-sm font-bold", totalPnL >= 0 ? "text-primary" : "text-error")}>
                {totalPnL >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                ₹{Math.abs(totalPnL).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                <span className="text-[10px] ml-1">({totalReturnPercent >= 0 ? '+' : ''}{totalReturnPercent.toFixed(2)}%)</span>
              </div>
            </div>
            <div className={cn(
              "px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest border",
              totalReturnPercent >= 0 ? "bg-primary/10 text-primary border-primary/20" : "bg-error/10 text-error border-error/20"
            )}>
              {totalReturnPercent >= 0 ? '+' : ''}{totalReturnPercent.toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Invested</span>
          <span className="font-mono text-lg font-bold">₹{totalInvestment.toLocaleString('en-IN')}</span>
        </div>
        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Available Cash</span>
          <span className="font-mono text-lg font-bold text-secondary">₹{balance.toLocaleString('en-IN')}</span>
        </div>
        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Unrealized P&L</span>
          <span className={cn("font-mono text-lg font-bold", unrealizedPnl >= 0 ? "text-primary" : "text-error")}>
            {unrealizedPnl >= 0 ? '+' : ''}₹{unrealizedPnl.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Realized P&L</span>
          <span className={cn("font-mono text-lg font-bold", realizedPnl >= 0 ? "text-primary" : "text-error")}>
            {realizedPnl >= 0 ? '+' : ''}₹{realizedPnl.toLocaleString('en-IN')}
          </span>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Portfolio Value History</h3>
          <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">Live</span>
        </div>
        <div className="h-64 card-surface p-4">
          {chartHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartHistory}>
                <defs>
                  <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF41" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#00FF41" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2A2A2A" />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#00FF41"
                  fillOpacity={1}
                  fill="url(#pnlGrad)"
                  strokeWidth={2}
                  animationDuration={500}
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-xs font-mono text-on-surface-variant">Portfolio history will appear here as you trade</p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-[10px] font-mono text-on-surface uppercase tracking-[0.2em] font-bold">Your Holdings ({holdings.length})</h2>
          <div className="flex gap-2">
            <button className="w-8 h-8 rounded-full border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors">
              <SortAsc className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-full border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors">
              <ListFilter className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {holdings.map((holding, i) => {
            const currentPrice = getPrice(holding.symbol) ?? holding.ltp;
            const holdingValue = holding.qty * currentPrice;
            const holdingPnL = holdingValue - (holding.qty * holding.avgPrice);
            const holdingPnLPercent = ((currentPrice - holding.avgPrice) / holding.avgPrice) * 100;
            const isProfitable = holdingPnL >= 0;

            return (
              <div key={i} className="card-surface p-4 flex justify-between items-center group hover:border-on-surface-variant transition-colors cursor-pointer">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center border border-outline text-lg font-bold">
                    {holding.symbol[0]}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono font-bold text-primary mb-0.5">{holding.symbol}</span>
                    <span className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest">
                      {holding.qty} Shares · Avg. ₹{holding.avgPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-mono font-bold">₹{holdingValue.toLocaleString('en-IN')}</span>
                  <span className={cn("text-[10px] font-mono font-bold", isProfitable ? "text-primary" : "text-red-500")}>
                    {isProfitable ? '+' : ''}{holdingPnLPercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
          {holdings.length === 0 && (
            <div className="p-8 text-center card-surface border-dashed">
              <p className="text-sm text-on-surface-variant font-mono">No active holdings. Execute your first trade to begin.</p>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
