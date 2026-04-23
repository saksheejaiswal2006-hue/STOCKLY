import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUp, ArrowDown, ListFilter, SortAsc, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from '../services/AuthContext';

const CHART_DATA = [
  { time: 'Jan', value: 80000 },
  { time: 'Feb', value: 85000 },
  { time: 'Mar', value: 82000 },
  { time: 'Apr', value: 95000 },
  { time: 'May', value: 100000 },
  { time: 'Jun', value: 112450 },
];

export function Portfolio() {
  const { profile, holdings, loading } = useAuth();
  
  if (loading) return <div className="p-8 text-center flex flex-col items-center gap-4">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
    <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">Accessing Ledger...</span>
  </div>;

  const currentPortfolioValue = holdings.reduce((acc, h) => acc + (h.shares * 2845.20), 0); 
  const totalInvestment = holdings.reduce((acc, h) => acc + (h.shares * h.avgPrice), 0);
  const totalPnL = currentPortfolioValue - totalInvestment;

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
            ₹{(currentPortfolioValue + (profile?.balance || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
          <span className="font-mono text-lg font-bold text-secondary">₹{(profile?.balance || 0).toLocaleString('en-IN')}</span>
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
            <AreaChart data={CHART_DATA}>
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
          {holdings.map((holding, i) => (
            <div key={i} className="card-surface p-4 flex justify-between items-center group hover:border-on-surface-variant transition-colors cursor-pointer">
              <div className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center border border-outline text-lg font-bold">
                  {holding.symbol[0]}
                </div>
                <div className="flex flex-col">
                  <span className="font-mono font-bold text-primary mb-0.5">{holding.symbol}</span>
                  <span className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest">
                    {holding.shares} Shares · Avg. ₹{holding.avgPrice.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono font-bold">₹{(holding.shares * 2845.20).toLocaleString('en-IN')}</span>
                <span className="text-[10px] text-primary font-mono font-bold">
                  {((2845.20 - holding.avgPrice) / holding.avgPrice * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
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
