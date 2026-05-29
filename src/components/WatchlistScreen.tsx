import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Search, ArrowUp, ArrowDown, Loader2, AlertCircle, X } from 'lucide-react';
import { STOCKS } from '../constants';
import { Stock } from '../types';
import { cn } from '../lib/utils';
import { usePrice } from '../services/PriceContext';
import {
  subscribeToWatchlist,
  addToWatchlist,
  removeFromWatchlist,
  getCurrentUserId,
} from '../services/watchlistService';
import { WatchlistItem } from '../services/apiClient';

export function WatchlistScreen({ onSelectStock }: { onSelectStock: (stock: Stock) => void }) {
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');
  const [addingSymbol, setAddingSymbol] = useState(false);
  const [removingSymbol, setRemovingSymbol] = useState<string | null>(null);

  const { getPrice, getPriceChange } = usePrice();

  // Subscribe to real-time watchlist updates
  useEffect(() => {
    const userId = getCurrentUserId();
    if (!userId) {
      setError('Please sign in to view your watchlist');
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToWatchlist(userId, (items) => {
      setWatchlistItems(items);
      setLoading(false);
      setError(null);
    });

    return () => unsubscribe();
  }, []);

  // Handle adding symbol to watchlist
  const handleAddSymbol = async () => {
    if (!newSymbol.trim()) return;

    setAddingSymbol(true);
    setError(null);

    try {
      await addToWatchlist(newSymbol.trim().toUpperCase());
      setNewSymbol('');
      setShowAddDialog(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add symbol');
    } finally {
      setAddingSymbol(false);
    }
  };

  // Handle removing symbol from watchlist
  const handleRemoveSymbol = async (symbol: string) => {
    setRemovingSymbol(symbol);
    setError(null);

    try {
      await removeFromWatchlist(symbol);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove symbol');
    } finally {
      setRemovingSymbol(null);
    }
  };

  // Get stock data with real-time prices
  const getStockData = (item: WatchlistItem): Stock | null => {
    const stockInfo = STOCKS.find((s) => s.symbol === item.symbol);
    if (!stockInfo) return null;

    const currentPrice = getPrice(item.symbol);
    if (!currentPrice) {
      // Return stock with original price if real-time price not available
      return stockInfo;
    }

    const { change, changePercent } = getPriceChange(item.symbol, stockInfo.price);

    return {
      ...stockInfo,
      price: currentPrice,
      change,
      changePercent,
    };
  };

  // Filter watchlist based on search query
  const filteredWatchlist = watchlistItems
    .map(getStockData)
    .filter((stock): stock is Stock => stock !== null)
    .filter(
      (stock) =>
        stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stock.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-32 pt-4">
      <div className="px-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter">Watchlist</h1>
          <button
            onClick={() => setShowAddDialog(true)}
            className="p-2.5 bg-primary/10 text-primary rounded-xl border border-primary/20 hover:bg-primary/20 transition-all flex items-center gap-2 group"
          >
            <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest">
              Add Symbol
            </span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-error/10 border border-error/20 rounded-xl p-3 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-error" />
            <span className="text-sm text-error">{error}</span>
          </motion.div>
        )}

        {/* Search Bar */}
        <section className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
          <input
            placeholder="Search Watchlist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border border-outline/30 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-primary transition-colors font-medium"
          />
        </section>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )}

        {/* Watchlist Items */}
        {!loading && (
          <section className="space-y-3">
            {filteredWatchlist.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-on-surface-variant text-sm">
                  {searchQuery
                    ? 'No symbols found matching your search'
                    : 'Your watchlist is empty. Add symbols to get started.'}
                </p>
              </div>
            ) : (
              filteredWatchlist.map((stock) => (
                <motion.div
                  key={stock.symbol}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="card-surface p-4 flex justify-between items-center group cursor-pointer border-outline/20 bg-surface-container-low/40 relative overflow-hidden"
                >
                  <div
                    onClick={() => onSelectStock(stock)}
                    className="flex gap-4 items-center flex-1"
                  >
                    <div className="flex flex-col">
                      <span className="font-bold tracking-tight text-on-surface group-hover:text-primary transition-colors">
                        {stock.symbol}
                      </span>
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">
                        {stock.name}
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={() => onSelectStock(stock)}
                    className="flex-grow mx-4 h-4 flex items-end"
                  >
                    {/* Sparkline visualization */}
                    <div className="flex gap-0.5 items-end h-full">
                      {[3, 5, 2, 8, 4, 9, 2, 6, 1, 7].map((h, i) => (
                        <div
                          key={i}
                          className={cn(
                            'w-1 rounded-t-sm',
                            stock.change >= 0 ? 'bg-primary/20' : 'bg-error/20'
                          )}
                          style={{ height: `${h * 10}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  <div
                    onClick={() => onSelectStock(stock)}
                    className="flex flex-col items-end mr-2"
                  >
                    <span className="font-mono font-bold text-on-surface">
                      ₹{stock.price.toLocaleString('en-IN')}
                    </span>
                    <span
                      className={cn(
                        'font-mono text-[10px] font-bold flex items-center gap-0.5 px-1.5 py-0.5 rounded',
                        stock.change >= 0
                          ? 'bg-primary/10 text-primary'
                          : 'bg-error/10 text-error'
                      )}
                    >
                      {stock.change >= 0 ? (
                        <ArrowUp className="w-2 h-2" />
                      ) : (
                        <ArrowDown className="w-2 h-2" />
                      )}
                      {Math.abs(stock.changePercent)}%
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSymbol(stock.symbol);
                    }}
                    disabled={removingSymbol === stock.symbol}
                    className="p-2 hover:bg-error/10 rounded-lg transition-colors"
                  >
                    {removingSymbol === stock.symbol ? (
                      <Loader2 className="w-4 h-4 animate-spin text-error" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-on-surface-variant hover:text-error transition-colors" />
                    )}
                  </button>
                </motion.div>
              ))
            )}
          </section>
        )}
      </div>

      {/* Add Symbol Dialog */}
      <AnimatePresence>
        {showAddDialog && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddDialog(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-surface-container rounded-2xl p-6 z-50 shadow-xl"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Add Symbol</h2>
                <button
                  onClick={() => setShowAddDialog(false)}
                  className="p-2 hover:bg-surface-container-high rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Enter symbol (e.g., RELIANCE)"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSymbol()}
                  className="w-full bg-surface-container-low border border-outline/30 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-primary transition-colors font-medium"
                  autoFocus
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAddDialog(false)}
                    className="flex-1 py-3 bg-surface-container-high rounded-xl font-medium text-sm hover:bg-surface-container-highest transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddSymbol}
                    disabled={!newSymbol.trim() || addingSymbol}
                    className="flex-1 py-3 bg-primary text-on-primary rounded-xl font-medium text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {addingSymbol ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      'Add'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
