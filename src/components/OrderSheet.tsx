import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { Stock } from '../types';
import { cn } from '../lib/utils';
import { apiClient } from '../services/apiClient';
import { useToast } from '../services/ToastContext';
import { useAuth } from '../services/AuthContext';

interface OrderSheetProps {
  stock: Stock;
  type: 'BUY' | 'SELL';
  onClose: () => void;
  currentPrice: number;
}

export function OrderSheet({ stock, type, onClose, currentPrice }: OrderSheetProps) {
  const { showSuccess, showError } = useToast();
  const { profile, holdings } = useAuth();
  const [qty, setQty] = useState('1');
  const [executing, setExecuting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ownedQty = holdings.find(h => h.symbol === stock.symbol)?.qty || 0;
  const quantity = parseInt(qty) || 0;
  const totalValue = quantity * currentPrice;

  const validate = useCallback((): string | null => {
    if (quantity <= 0) return 'Please enter a valid quantity';
    if (type === 'BUY') {
      const cost = quantity * currentPrice;
      if (cost <= 0) return 'Invalid order value';
      if ((profile?.balance || 0) < cost) return `Insufficient funds. You need ₹${cost.toLocaleString('en-IN')} but only have ₹${(profile?.balance || 0).toLocaleString('en-IN')}.`;
    } else {
      if (quantity > ownedQty) return `Insufficient shares. You own ${ownedQty} ${stock.symbol} shares.`;
    }
    return null;
  }, [quantity, currentPrice, type, ownedQty, stock.symbol, profile?.balance]);

  const handleOpenConfirm = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setShowConfirm(true);
  };

  const handleExecute = async () => {
    setExecuting(true);
    setError(null);

    try {
      const response = type === 'BUY'
        ? await apiClient.buyStock(stock.symbol, quantity)
        : await apiClient.sellStock(stock.symbol, quantity);

      if (response.error) throw new Error(response.error);

      setShowConfirm(false);
      window.dispatchEvent(new CustomEvent('tradeExecuted', {
        detail: { side: type, symbol: stock.symbol, qty: quantity, price: currentPrice }
      }));

      showSuccess(
        `${type} Order Executed`,
        `Successfully ${type === 'BUY' ? 'bought' : 'sold'} ${quantity} shares of ${stock.symbol} at ₹${currentPrice.toFixed(2)}`
      );

      closeTimerRef.current = setTimeout(onClose, 1500);
    } catch (err: any) {
      const errorMessage = err?.message || 'Transaction failed';
      setError(errorMessage);
      showError(`${type} Order Failed`, errorMessage);
    } finally {
      setExecuting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-[200] flex flex-col bg-background"
    >
      <header className="flex justify-between items-center px-4 h-16 border-b border-outline/20">
        <button onClick={onClose} className="p-2"><X className="w-6 h-6 text-on-surface-variant" /></button>
        <div className="flex flex-col items-center">
          <span className={cn(
            "font-mono font-bold tracking-[0.2em] text-sm uppercase",
            type === 'BUY' ? "text-primary" : "text-error"
          )}>
            {type} {stock.symbol}
          </span>
          <span className="text-[9px] text-on-surface-variant uppercase font-mono font-bold">{stock.name} · NSE</span>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-grow p-6 space-y-6 overflow-y-auto no-scrollbar">
        <section className="card-surface p-5 bg-surface-container-low border border-outline/20 rounded-2xl space-y-2">
          <div className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Live Market Price</div>
          <div className="text-3xl font-bold font-mono tracking-tighter">₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span className="text-[9px] font-mono text-primary uppercase tracking-widest font-bold">Real-Time</span>
          </div>
        </section>

        <div className="space-y-2">
          <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest ml-1">Quantity</label>
          <div className="flex gap-3 items-center">
            <button
              onClick={() => setQty(Math.max(1, quantity - 1).toString())}
              className="w-12 h-12 rounded-xl bg-surface-container border border-outline/30 text-on-surface font-mono font-bold text-lg hover:bg-surface-container-high transition-all"
            >-</button>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="flex-1 bg-surface-container-low border border-outline/30 rounded-2xl p-4 text-3xl font-mono font-bold text-on-surface text-center focus:outline-none focus:border-primary transition-all"
              placeholder="0"
              min="1"
            />
            <button
              onClick={() => setQty((quantity + 1).toString())}
              className="w-12 h-12 rounded-xl bg-surface-container border border-outline/30 text-on-surface font-mono font-bold text-lg hover:bg-surface-container-high transition-all"
            >+</button>
          </div>
        </div>

        {type === 'SELL' && (
          <div className="flex gap-2">
            {[Math.floor(ownedQty * 0.25), Math.floor(ownedQty * 0.5), Math.floor(ownedQty * 0.75), ownedQty].filter(v => v > 0).map(pct => (
              <button
                key={pct}
                onClick={() => setQty(pct.toString())}
                className={cn(
                  "flex-1 py-2 rounded-xl text-[9px] font-mono font-bold uppercase tracking-widest border transition-all",
                  quantity === pct
                    ? "bg-error/10 text-error border-error/30"
                    : "bg-surface-container text-on-surface-variant border-outline/20 hover:border-error/30"
                )}
              >{pct === ownedQty ? 'MAX' : `${Math.round((pct / ownedQty) * 100)}%`}</button>
            ))}
          </div>
        )}

        <section className="card-surface p-4 flex justify-between items-center bg-primary/5 border-primary/20 rounded-2xl">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-mono text-primary uppercase tracking-[0.2em] font-bold">Total {type === 'BUY' ? 'Cost' : 'Credit'}</span>
            <span className="text-2xl font-mono font-bold text-on-surface">₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest">{quantity} × ₹{currentPrice.toFixed(2)}</span>
          </div>
        </section>

        {type === 'BUY' && (
          <div className="px-1 py-2 flex justify-between items-center text-[10px] font-mono text-on-surface-variant">
            <span>Available Balance</span>
            <span className={cn("font-bold", (profile?.balance || 0) >= totalValue ? "text-primary" : "text-error")}>
              ₹{(profile?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}

        {error && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-error shrink-0" />
            <p className="text-xs text-error font-medium font-mono">{error}</p>
          </div>
        )}
      </main>

      <footer className="p-6 pb-safe border-t border-outline/20 bg-background/80 backdrop-blur-3xl">
        <button
          onClick={handleOpenConfirm}
          disabled={executing}
          className={cn(
            "w-full py-4 rounded-2xl font-mono font-black uppercase tracking-[0.25em] text-sm transition-all active:scale-95 flex items-center justify-center gap-3",
            type === 'BUY'
              ? "bg-primary text-black hover:bg-primary/90 shadow-[0_0_20px_rgba(0,255,65,0.2)]"
              : "bg-error text-white hover:bg-error/90 shadow-[0_0_20px_rgba(255,59,48,0.2)]"
          )}
        >
          {executing ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Executing...</>
          ) : (
            <>{type === 'BUY' ? 'Buy' : 'Sell'} {quantity} Shares <ArrowRight className="w-5 h-5" /></>
          )}
        </button>
      </footer>

      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
          >
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-background border border-outline/20 rounded-t-3xl sm:rounded-3xl p-6 space-y-6"
            >
              <div className="text-center">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3",
                  type === 'BUY' ? "bg-primary/10" : "bg-error/10"
                )}>
                  <CheckCircle2 className={cn("w-8 h-8", type === 'BUY' ? "text-primary" : "text-error")} />
                </div>
                <h2 className="text-lg font-bold font-mono">Confirm {type} Order</h2>
                <p className="text-xs text-on-surface-variant font-mono mt-1">Review your order details below</p>
              </div>

              <div className="space-y-3 bg-surface-container-low rounded-2xl p-4 border border-outline/20">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-on-surface-variant">Stock</span>
                  <span className="font-bold">{stock.name} ({stock.symbol})</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-on-surface-variant">Side</span>
                  <span className={cn("font-bold uppercase", type === 'BUY' ? "text-primary" : "text-error")}>{type}</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-on-surface-variant">Quantity</span>
                  <span className="font-bold">{quantity}</span>
                </div>
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-on-surface-variant">Execution Price</span>
                  <span className="font-bold">₹{currentPrice.toFixed(2)}</span>
                </div>
                <div className="border-t border-outline/20 pt-3 flex justify-between text-sm font-mono">
                  <span className="text-on-surface-variant">Total {type === 'BUY' ? 'Cost' : 'Credit'}</span>
                  <span className="font-bold text-lg">₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 rounded-2xl border border-outline/30 font-mono text-xs font-bold uppercase tracking-widest text-on-surface-variant hover:bg-surface-container transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExecute}
                  disabled={executing}
                  className={cn(
                    "flex-1 py-3 rounded-2xl font-mono text-xs font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2",
                    type === 'BUY'
                      ? "bg-primary text-black hover:bg-primary/90"
                      : "bg-error text-white hover:bg-error/90"
                  )}
                >
                  {executing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Confirm {type}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
