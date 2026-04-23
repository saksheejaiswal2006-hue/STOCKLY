import React from 'react';
import { motion } from 'motion/react';
import { ListTodo, Plus, Trash2, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { STOCKS } from '../constants';
import { Stock } from '../types';
import { cn } from '../lib/utils';

export function WatchlistScreen({ onSelectStock }: { onSelectStock: (stock: Stock) => void }) {
  // In a real app, this would come from Firestore
  const watchlist = [STOCKS[0], STOCKS[2], STOCKS[5], STOCKS[10]].filter(Boolean);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 pt-4"
    >
      <div className="px-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter">Watchlist</h1>
          <button className="p-2.5 bg-primary/10 text-primary rounded-xl border border-primary/20 hover:bg-primary/20 transition-all flex items-center gap-2 group">
             <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
             <span className="font-mono text-[10px] font-bold uppercase tracking-widest">Add Symbol</span>
          </button>
        </div>

        <section className="relative">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
           <input 
             placeholder="Search Watchlist..." 
             className="w-full bg-surface-container-low border border-outline/30 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-primary transition-colors font-medium"
           />
        </section>

        <section className="space-y-3">
          {watchlist.map((stock) => (
            <motion.div 
              key={stock.id}
              onClick={() => onSelectStock(stock)}
              className="card-surface p-4 flex justify-between items-center group cursor-pointer border-outline/20 bg-surface-container-low/40 relative overflow-hidden"
            >
              <div className="flex gap-4 items-center">
                <div className="flex flex-col">
                  <span className="font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">{stock.symbol}</span>
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">{stock.name}</span>
                </div>
              </div>
              
              <div className="flex-grow mx-4 h-4 flex items-end">
                 {/* Sparkline visualization */}
                 <div className="flex gap-0.5 items-end h-full">
                    {[3,5,2,8,4,9,2,6,1,7].map((h, i) => (
                      <div 
                        key={i} 
                        className={cn("w-1 rounded-t-sm", stock.change >= 0 ? "bg-primary/20" : "bg-error/20")} 
                        style={{ height: `${h * 10}%` }}
                      />
                    ))}
                 </div>
              </div>

              <div className="flex flex-col items-end">
                <span className="font-mono font-bold text-on-surface">₹{stock.price.toLocaleString('en-IN')}</span>
                <span className={cn(
                  "font-mono text-[10px] font-bold flex items-center gap-0.5 px-1.5 py-0.5 rounded",
                  stock.change >= 0 ? "bg-primary/10 text-primary" : "bg-error/10 text-error"
                )}>
                  {stock.change >= 0 ? <ArrowUp className="w-2 h-2" /> : <ArrowDown className="w-2 h-2" />}
                  {Math.abs(stock.changePercent)}%
                </span>
              </div>
            </motion.div>
          ))}
          
          <button className="w-full py-8 border-2 border-dashed border-outline/20 rounded-2xl flex flex-col items-center justify-center gap-2 group hover:border-primary/30 transition-all opacity-50 hover:opacity-100">
             <div className="w-10 h-10 rounded-full bg-surface-container border border-outline flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5 text-on-surface-variant" />
             </div>
             <span className="font-mono text-[10px] uppercase font-bold text-on-surface-variant tracking-widest">Connect to TradingView</span>
          </button>
        </section>
      </div>
    </motion.div>
  );
}
