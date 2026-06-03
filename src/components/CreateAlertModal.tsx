import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, X, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { Stock } from '../types';
import { apiClient } from '../services/apiClient';
import { cn } from '../lib/utils';

export function CreateAlertModal({ stock, currentPrice, onClose }: { stock: Stock, currentPrice: number, onClose: () => void }) {
  const [targetPrice, setTargetPrice] = useState(currentPrice.toString());
  const [condition, setCondition] = useState<'ABOVE' | 'BELOW'>(currentPrice > 0 ? 'ABOVE' : 'BELOW');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      setError('Please enter a valid target price');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.createPriceAlert({
        symbol: stock.symbol,
        targetPrice: price,
        condition
      });
      if (response.error) throw new Error(response.error);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-md bg-surface-container rounded-3xl p-6 shadow-2xl border border-outline/20"
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary glow-green" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Price Alert</h2>
              <p className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">{stock.symbol} · NSE</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-surface-container-high rounded-xl transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-black text-on-surface-variant uppercase tracking-widest ml-1">Condition</label>
            <div className="flex gap-2">
              <button
                onClick={() => setCondition('ABOVE')}
                className={cn(
                  "flex-1 py-3 rounded-2xl border font-mono text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                  condition === 'ABOVE' ? "bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(0,255,65,0.1)]" : "bg-surface-container-low border-outline/20 text-on-surface-variant"
                )}
              >
                <TrendingUp className="w-3.5 h-3.5" /> Price Above
              </button>
              <button
                onClick={() => setCondition('BELOW')}
                className={cn(
                  "flex-1 py-3 rounded-2xl border font-mono text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                  condition === 'BELOW' ? "bg-error/10 border-error text-error shadow-[0_0_15px_rgba(255,59,48,0.1)]" : "bg-surface-container-low border-outline/20 text-on-surface-variant"
                )}
              >
                <TrendingDown className="w-3.5 h-3.5" /> Price Below
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-mono font-black text-on-surface-variant uppercase tracking-widest ml-1">Target Price (₹)</label>
            <div className="relative">
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full bg-surface-container-low border border-outline/30 rounded-2xl py-4 px-5 text-2xl font-mono font-black tracking-tighter focus:outline-none focus:border-primary transition-all"
                placeholder="0.00"
                step="0.05"
              />
              <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-on-surface-variant/40 uppercase font-bold">Current: ₹{currentPrice}</div>
            </div>
          </div>

          {error && (
            <p className="text-[10px] font-mono font-bold text-error uppercase text-center">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-primary text-black font-mono font-black uppercase tracking-[0.2em] rounded-2xl glow-green hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Bell className="w-5 h-5" />}
            {loading ? 'SETTING ALERT...' : 'SET PRICE ALERT'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
