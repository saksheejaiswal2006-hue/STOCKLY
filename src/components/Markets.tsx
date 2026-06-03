import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, ArrowUp, ArrowDown, Activity, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { usePrice } from '../services/PriceContext';
import { MARKET_TABS } from '../constants';

const INDEX_MAP = [
  { label: 'Nifty 50', symbol: 'NIFTY50' },
  { label: 'Sensex', symbol: 'SENSEX' },
  { label: 'Bank Nifty', symbol: 'BANKNIFTY' },
  { label: 'Nifty IT', symbol: 'NIFTYIT' },
];

export function Markets({ onSelectStock }: { onSelectStock?: (stock: any) => void }) {
  const { stocks, getPrice, loading, connected } = usePrice();
  const [activeTab, setActiveTab] = useState('GAINERS');

  const indices = useMemo(() => INDEX_MAP.map(idx => {
    const price = getPrice(idx.symbol);
    const change = price ? price - 20000 : 0;
    const pct = price ? (change / 20000) * 100 : 0;
    const isUp = pct >= 0;
    return {
      label: idx.label,
      value: price ? price.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '--',
      change: price ? `${isUp ? '+' : ''}${pct.toFixed(1)}%` : '--',
      color: price ? (isUp ? '#00FF41' : '#FF3B30') : '#939393',
    };
  }), [getPrice]);

  const marketStocks = useMemo(() => {
    return stocks.map(meta => {
      const currentPrice = getPrice(meta.symbol) || meta.price || 0;
      const basePrice = meta.previousClose || meta.price || 1;
      const rawChange = currentPrice - basePrice;
      const changePercent = basePrice > 0 ? (rawChange / basePrice) * 100 : 0;
      return {
        ...meta,
        price: currentPrice,
        change: Number(rawChange.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
      };
    });
  }, [stocks, getPrice]);

  const sorted = useMemo(() => {
    const all = [...marketStocks].filter(s => s.price > 0);
    return {
      GAINERS: all.sort((a, b) => b.changePercent - a.changePercent).slice(0, 10),
      LOSERS: all.sort((a, b) => a.changePercent - b.changePercent).slice(0, 10),
      VOLUME: all.sort((a, b) => (b.volume || 0) > (a.volume || 0) ? 1 : -1).slice(0, 10),
    };
  }, [marketStocks]);

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">Scanning Markets...</span>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-32 px-4 space-y-6">
      <section className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4">
        {indices.map((idx, i) => (
          <div key={i} className="card-surface p-3 flex flex-col gap-1 border-outline/20 bg-surface-container-low/40">
            <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">{idx.label}</span>
            <span className="font-mono text-sm font-bold tracking-tighter">{idx.value}</span>
            <span className="font-mono text-[10px] font-bold" style={{ color: idx.color }}>{idx.change}</span>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          {MARKET_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest transition-all border",
                activeTab === tab.id
                  ? "bg-primary text-black border-primary shadow-[0_0_15px_rgba(0,255,65,0.2)]"
                  : "text-on-surface-variant border-transparent hover:text-on-surface"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          {sorted[activeTab as keyof typeof sorted].length > 0 ? sorted[activeTab as keyof typeof sorted].map((stock, i) => {
            const isUp = stock.changePercent >= 0;
            return (
              <div
                key={stock.symbol}
                onClick={() => onSelectStock?.(stock)}
                className="card-surface p-4 flex justify-between items-center bg-surface-container-low/30 hover:bg-surface-container-low/60 border-outline/20 cursor-pointer group active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-on-surface-variant w-5">{i + 1}</span>
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center font-bold border", isUp ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20")}>
                    {stock.symbol[0]}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{stock.symbol}</div>
                    <div className="text-[9px] text-on-surface-variant font-mono">{stock.sector || 'Equity'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold">₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                  <div className={cn("font-mono text-[10px] font-bold", isUp ? "text-primary" : "text-error")}>
                    {isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="p-8 text-center">
              <p className="text-sm text-on-surface-variant font-mono">No {activeTab.toLowerCase()} data available</p>
            </div>
          )}
        </div>
      </section>
    </motion.div>
  );
}
