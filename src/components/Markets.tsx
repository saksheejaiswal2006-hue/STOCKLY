import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, Activity, Globe, Zap, BarChart2, Search, Wifi, WifiOff } from 'lucide-react';
import { STOCKS } from '../constants';
import { cn } from '../lib/utils';
import { Stock } from '../types';
import { usePrice } from '../services/PriceContext';

export function Markets({ onSelectStock }: { onSelectStock: (stock: Stock) => void }) {
  const [tab, setTab] = useState<'GAINERS' | 'LOSERS' | 'VOLUME' | 'SECTORS'>('GAINERS');
  const { prices, connected, getPrice, getPriceChange, marketOpen, stocks, loading } = usePrice();
  
  // Enrich stocks with real-time prices and calculate changes
  const enrichedStocks = useMemo(() => {
    return stocks.map(meta => {
      const currentPrice = getPrice(meta.symbol);
      const basePrice = meta.price || currentPrice || 0; // Use meta price or current price
      
      const { change, changePercent } = getPriceChange(meta.symbol, basePrice);
      
      return {
        ...meta,
        price: currentPrice || basePrice,
        change,
        changePercent,
      };
    });
  }, [stocks, prices, getPrice, getPriceChange]);
  
  const gainers = [...enrichedStocks].filter(Boolean).sort((a, b) => b.changePercent - a.changePercent).slice(0, 10);
  const losers = [...enrichedStocks].filter(Boolean).sort((a, b) => a.changePercent - b.changePercent).slice(0, 10);

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">Scanning Markets...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32"
    >
      <div className="p-4 space-y-6">
        {/* Connection Status Indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {marketOpen ? (
               <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_10px_rgba(0,255,65,0.5)]" />
                  <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-widest">Market Open</span>
               </div>
             ) : (
               <div className="flex items-center gap-2 px-3 py-1 bg-error/10 border border-error/20 rounded-full">
                  <div className="w-1.5 h-1.5 bg-error rounded-full opacity-50" />
                  <span className="text-[10px] font-mono font-bold text-error uppercase tracking-widest">Market Closed</span>
               </div>
             )}
             
             <div className="flex items-center gap-2 text-on-surface-variant/40">
                {connected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span className="text-[9px] font-mono uppercase tracking-widest">{connected ? 'Live Feed' : 'Offline'}</span>
             </div>
          </div>
        </div>

        {/* Global Market Status */}
        <section className="flex gap-3 overflow-x-auto pb-4 no-scrollbar -mx-4 px-4">
          {[
            { label: 'Nifty 50', value: '22,450.20', change: '+1.2%', color: '#00FF41' },
            { label: 'Sensex', value: '73,920.45', change: '+0.8%', color: '#00FF41' },
            { label: 'Bank Nifty', value: '47,810.10', change: '-0.3%', color: '#FF3B30' },
            { label: 'Nifty IT', value: '35,420.00', change: '+2.1%', color: '#00FF41' },
          ].map((index, i) => (
            <div key={i} className="min-w-[140px] card-surface p-4 flex flex-col gap-1 border-outline/20 bg-surface-container-low/50">
              <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">{index.label}</span>
              <span className="text-sm font-bold font-mono tracking-tighter">{index.value}</span>
              <span className="text-[10px] font-bold font-mono" style={{ color: index.color }}>{index.change}</span>
            </div>
          ))}
        </section>

        {/* Tab Selection */}
        <section className="flex border-b border-outline/20">
          {[
            { id: 'GAINERS', label: 'Top Gainers', icon: TrendingUp },
            { id: 'LOSERS', label: 'Top Losers', icon: TrendingDown },
            { id: 'VOLUME', label: 'High Volume', icon: Activity },
            { id: 'SECTORS', label: 'Sectors', icon: Globe },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={cn(
                "flex-1 flex flex-col items-center gap-2 pb-3 transition-all relative",
                tab === t.id ? "text-primary" : "text-on-surface-variant"
              )}
            >
              <t.icon className={cn("w-4 h-4", tab === t.id && "glow-green")} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{t.label}</span>
              {tab === t.id && <motion.div layoutId="marketTab" className="absolute bottom-0 w-full h-0.5 bg-primary glow-green" />}
            </button>
          ))}
        </section>

        {/* List Content */}
        <section className="space-y-3">
          {(tab === 'GAINERS' ? gainers : tab === 'LOSERS' ? losers : gainers).map((stock, i) => (
            <motion.div
              layout
              key={stock.id}
              onClick={() => onSelectStock(stock)}
              className="card-surface p-4 flex justify-between items-center group active:scale-[0.98] transition-transform cursor-pointer border-outline/20 bg-surface-container-low/40"
            >
              <div className="flex gap-4 items-center">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg border transition-all group-hover:scale-110",
                  stock.changePercent >= 0 ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                )}>
                  {stock.symbol[0]}
                </div>
                <div className="flex flex-col">
                  <span className="font-bold tracking-tight text-on-surface">{stock.symbol}</span>
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">{stock.name}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                 <span className="font-mono font-bold text-on-surface">₹{stock.price.toLocaleString('en-IN')}</span>
                 <div className={cn(
                   "flex items-center gap-1 font-mono text-[10px] font-black",
                   stock.changePercent >= 0 ? "text-primary" : "text-error"
                 )}>
                   {stock.changePercent >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                   {Math.abs(stock.changePercent)}%
                 </div>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Sector Insights (Conditional) */}
        {tab === 'SECTORS' && (
           <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'IT', stocks: '12 Stocks', trend: '+2.4%', color: '#00FF41' },
                { name: 'Banking', stocks: '8 Stocks', trend: '-0.8%', color: '#FF3B30' },
                { name: 'Pharma', stocks: '15 Stocks', trend: '+1.1%', color: '#00FF41' },
                { name: 'Energy', stocks: '10 Stocks', trend: '+0.5%', color: '#00FF41' },
              ].map((s, i) => (
                <div key={i} className="card-surface p-5 space-y-2 border-outline/20 bg-surface-container-low">
                   <div className="w-8 h-8 rounded-lg bg-surface-container border border-outline/30 flex items-center justify-center">
                      <Globe className="w-4 h-4 text-on-surface-variant" />
                   </div>
                   <h4 className="font-bold">{s.name}</h4>
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono text-on-surface-variant uppercase">{s.stocks}</span>
                      <span className="text-[10px] font-mono font-bold" style={{ color: s.color }}>{s.trend}</span>
                   </div>
                </div>
              ))}
           </div>
        )}
      </div>
    </motion.div>
  );
}
