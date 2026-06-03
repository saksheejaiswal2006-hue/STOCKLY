import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, TrendingUp, TrendingDown, Clock, ArrowUpRight, Plus, Star } from 'lucide-react';
import { STOCKS, SEARCH_HISTORY } from '../constants';
import { Stock } from '../types';
import { cn } from '../lib/utils';

export function SearchScreen({ 
  onClose, 
  onSelectStock 
}: { 
  onClose: () => void, 
  onSelectStock: (stock: Stock) => void 
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Stock[]>([]);
  const [history, setHistory] = useState<string[]>(SEARCH_HISTORY);

  useEffect(() => {
    if (query.length < 1) {
      setResults([]);
      return;
    }
    const filtered = STOCKS.filter(s => 
      s.symbol.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase())
    );
    setResults(filtered);
  }, [query]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[150] bg-background flex flex-col"
    >
      <header className="p-4 border-b border-outline/20">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
          <input 
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbols, company name..."
            className="w-full bg-surface-container rounded-2xl py-4 pl-12 pr-12 text-on-surface font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-outline/30 placeholder:text-on-surface-variant/40"
          />
          {query.length > 0 ? (
            <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-surface-container-high rounded-full">
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={onClose} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-primary uppercase tracking-widest px-2">Cancel</button>
          )}
        </div>
      </header>

      <main className="flex-grow overflow-y-auto p-4 space-y-8">
        <AnimatePresence mode="wait">
          {query.length === 0 ? (
            <motion.div 
              key="history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <section>
                <div className="flex items-center gap-2 mb-4 text-on-surface-variant/60">
                   <Clock className="w-3.5 h-3.5" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest">Recent Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map(h => (
                    <button 
                      key={h} 
                      onClick={() => setQuery(h)}
                      className="px-4 py-2 bg-surface-container-low border border-outline/20 rounded-xl text-xs font-medium hover:bg-surface-container-high transition-colors"
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <div className="flex items-center gap-2 mb-4 text-on-surface-variant/60">
                   <TrendingUp className="w-3.5 h-3.5" />
                   <span className="text-[10px] font-mono font-bold uppercase tracking-widest">Trending Symbols</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {STOCKS.slice(0, 4).map(s => (
                    <button 
                      key={s.id} 
                      onClick={() => onSelectStock(s)}
                      className="card-surface p-4 flex justify-between items-center group bg-surface-container-low/40 border-outline/20"
                    >
                      <div className="flex flex-col items-start translate-y-0.5">
                        <span className="text-sm font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">{s.symbol}</span>
                        <span className="text-[8px] font-mono text-on-surface-variant uppercase tracking-widest">{s.market}</span>
                      </div>
                      <span className={cn(
                        "text-[10px] font-mono font-bold px-1.5 py-0.5 rounded",
                        s.change >= 0 ? "bg-primary/10 text-primary" : "bg-error/10 text-error"
                      )}>
                        {s.changePercent}%
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </motion.div>
          ) : results.length > 0 ? (
            <motion.div 
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              {results.map((stock) => {
                const isUp = stock.change >= 0;
                return (
                  <div 
                    key={stock.id}
                    onClick={() => onSelectStock(stock)}
                    className="card-surface p-4 flex justify-between items-center bg-surface-container-low/40 border-outline/10 hover:border-primary/30 transition-all cursor-pointer group active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-4">
                       <div className={cn(
                         "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg border",
                         isUp ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                       )}>
                         {stock.symbol[0]}
                       </div>
                       <div>
                        <div className="text-sm font-bold text-on-surface tracking-tight group-hover:text-primary transition-colors">{stock.symbol}</div>
                        <div className="text-[9px] text-on-surface-variant font-mono uppercase tracking-widest font-bold">{stock.name}</div>
                       </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-mono text-xs text-on-surface font-bold tracking-tight">₹{stock.price.toLocaleString('en-IN')}</div>
                      <div className={cn(
                        "font-mono text-[9px] mt-0.5 font-black",
                        isUp ? "text-primary" : "text-error"
                      )}>
                        {isUp ? '+' : ''}{stock.changePercent}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div 
               key="empty"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="py-32 flex flex-col items-center justify-center gap-4 text-center px-12"
            >
               <Search className="w-12 h-12 text-on-surface-variant/20 mb-2" />
               <h3 className="font-bold text-lg tracking-tight">No Results for "{query}"</h3>
               <p className="text-xs text-on-surface-variant font-mono uppercase tracking-widest leading-loose">
                  Ensure the symbol is correct or try searching common indices.
               </p>
               <button onClick={() => setQuery('')} className="mt-4 text-xs font-mono font-black text-primary border-b border-primary/30 pb-0.5 uppercase tracking-widest">Clear Search</button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </motion.div>
  );
}
