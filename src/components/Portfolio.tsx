import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUp, ArrowDown, ListFilter, SortAsc, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from '../services/AuthContext';
import { apiClient, PortfolioData } from '../services/apiClient';
import { usePrice } from '../services/PriceContext';
import { LOADING_TEXTS } from '../constants';

export function Portfolio() {
  const { user } = useAuth();
  const { getPrice } = usePrice();
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock historical data based on current value
  const generateHistory = (currentValue: number) => {
    const data = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let val = currentValue * 0.8; // Start at 80% of current
    for (let i = 0; i < 6; i++) {
      val += (Math.random() * 0.1 * currentValue);
      data.push({ time: months[i], value: Math.floor(val) });
    }
    data[5].value = currentValue; // Last point is current
    return data;
  };

  // Fetch portfolio data from backend on mount and every 10 seconds
  useEffect(() => {
    const fetchPortfolio = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      const response = await apiClient.getPortfolio();
      
      if (response.data) {
        setPortfolioData(response.data);
        setError(null);
      } else if (response.error && loading) { // Only show error if it's the initial load
        setError(response.error);
      }
      setLoading(false);
    };

    fetchPortfolio();
    const interval = setInterval(fetchPortfolio, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const realTimeValues = useMemo(() => {
    if (!portfolioData) {
      return {
        currentPortfolioValue: 0,
        totalInvestment: 0,
        totalPnL: 0,
        balance: 0,
        totalValue: 0
      };
    }

    let currentPortfolioValue = 0;
    let totalInvestment = 0;

    portfolioData.holdings.forEach(holding => {
      const currentPrice = getPrice(holding.symbol);
      const price = currentPrice ?? holding.ltp;
      
      currentPortfolioValue += holding.qty * price;
      totalInvestment += holding.qty * holding.avgPrice;
    });

    const totalPnL = currentPortfolioValue - totalInvestment;
    const totalValue = currentPortfolioValue + portfolioData.balance;

    return {
      currentPortfolioValue,
      totalInvestment,
      totalPnL,
      balance: portfolioData.balance,
      totalValue
    };
  }, [portfolioData, getPrice]);

  const { currentPortfolioValue, totalInvestment, totalPnL, balance, totalValue } = realTimeValues;
  const chartData = useMemo(() => portfolioData ? generateHistory(totalValue) : [], [totalValue]);

  // Loading state
  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">{LOADING_TEXTS.portfolio}</span>
      </div>
    );
  }

  // Error state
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

  // Not authenticated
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
      {/* Portfolio Stats Bento */}
      <section className="grid grid-cols-2 gap-4">
        <div className="col-span-2 card-surface p-6 bg-primary/5 border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="text-[10px] font-mono text-primary uppercase tracking-[0.3em] mb-1">Portfolio Value</div>
          <div className="text-3xl md:text-4xl font-bold tracking-tighter mb-2 font-mono">
            ₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="font-mono text-primary flex items-center gap-1 glow-green text-sm font-bold">
            <ArrowUp className="w-3 h-3" />
            +₹{totalPnL.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Invested</span>
          <span className="font-mono text-lg font-bold">₹{totalInvestment.toLocaleString('en-IN')}</span>
        </div>
        <div className="card-surface p-4 flex flex-col gap-1">
          <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Balance</span>
          <span className="font-mono text-lg font-bold text-secondary">₹{balance.toLocaleString('en-IN')}</span>
        </div>
      </section>

      {/* Main Performance Graph */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Performance History</h3>
          <span className="text-[10px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded">All Time</span>
        </div>
        <div className="h-64 card-surface p-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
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
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Holdings List */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-[10px] font-mono text-on-surface uppercase tracking-[0.2em]">Your Holdings ({holdings.length})</h2>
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
                  <span className={cn(
                    "text-[10px] font-mono font-bold",
                    isProfitable ? "text-primary" : "text-red-500"
                  )}>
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
