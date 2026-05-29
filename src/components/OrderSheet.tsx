import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft, ChevronsRight, Loader2, Info, AlertCircle, Settings2, CheckCircle2 } from 'lucide-react';
import { Stock, OrderType } from '../types';
import { cn } from '../lib/utils';
import { apiClient } from '../services/apiClient';
import { useToast } from '../services/ToastContext';

interface OrderSheetProps {
  stock: Stock;
  type: 'BUY' | 'SELL';
  onClose: () => void;
}

export function OrderSheet({ stock, type, onClose }: OrderSheetProps) {
  const { showSuccess, showError } = useToast();
  const [qty, setQty] = useState('1');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [limitPrice, setLimitPrice] = useState(stock.price.toString());
  const [executing, setExecuting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [swipeWidth, setSwipeWidth] = useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      setSwipeWidth(containerRef.current.clientWidth - 64);
    }
  }, []);

  const totalValue = parseFloat(qty) * (orderType === 'LIMIT' ? parseFloat(limitPrice) : stock.price);

  const handleOrder = async () => {
    setExecuting(true);
    setError(null);
    
    try {
      const quantity = parseInt(qty);
      
      // Validate quantity
      if (isNaN(quantity) || quantity <= 0) {
        throw new Error('Please enter a valid quantity');
      }
      
      // Call appropriate API endpoint based on order type
      const response = type === 'BUY' 
        ? await apiClient.buyStock(stock.symbol, quantity)
        : await apiClient.sellStock(stock.symbol, quantity);
      
      // Handle API error response
      if (response.error) {
        throw new Error(response.error);
      }
      
      // Show success state
      setSuccess(true);
      
      // Show toast notification
      showSuccess(
        `${type} Order Executed`,
        `Successfully ${type === 'BUY' ? 'bought' : 'sold'} ${quantity} shares of ${stock.symbol}`
      );
      
      // Close sheet after showing success message
      setTimeout(onClose, 2000);
    } catch (err: any) {
      const errorMessage = err?.message || 'Transaction failed';
      setError(errorMessage);
      
      // Show error toast
      showError(
        `${type} Order Failed`,
        errorMessage
      );
    } finally {
      setExecuting(false);
    }
  };

  const onDragEnd = (_: any, info: any) => {
    if (info.point.x > swipeWidth * 0.8) {
      handleOrder();
    }
  };

  const opacity = success || executing ? 0.2 : 1;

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
          <span className="text-[9px] text-on-surface-variant uppercase font-mono font-bold">Qty: {qty || '0'} · T+1 Settlement</span>
        </div>
        <button className="p-2"><Settings2 className="w-5 h-5 text-on-surface-variant" /></button>
      </header>

      <main className="flex-grow p-6 space-y-8 overflow-y-auto no-scrollbar">
        {/* Order Type Toggle */}
        <section className="flex bg-surface-container rounded-2xl p-1 border border-outline/20">
          {(['MARKET', 'LIMIT'] as OrderType[]).map((t) => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={cn(
                "flex-1 py-3 rounded-xl font-mono text-[10px] font-bold uppercase tracking-widest transition-all",
                orderType === t ? "bg-background text-on-surface shadow-sm border border-outline/30" : "text-on-surface-variant"
              )}
            >
              {t} Order
            </button>
          ))}
        </section>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest ml-1">Quantity</label>
            <input 
              type="number"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full bg-surface-container-low border border-outline/30 rounded-2xl p-4 text-2xl font-mono font-bold text-on-surface focus:outline-none focus:border-primary transition-all"
              placeholder="0"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest ml-1">Price (₹)</label>
            <input 
              type="number"
              disabled={orderType === 'MARKET'}
              value={orderType === 'MARKET' ? stock.price : limitPrice}
              onChange={(e) => setLimitPrice(e.target.value)}
              className={cn(
                "w-full bg-surface-container-low border border-outline/30 rounded-2xl p-4 text-2xl font-mono font-bold transition-all focus:outline-none focus:border-primary",
                orderType === 'MARKET' ? "text-on-surface-variant cursor-not-allowed opacity-50" : "text-on-surface"
              )}
            />
          </div>
        </div>

        {/* Estimated Value */}
        <section className="card-surface p-4 flex justify-between items-center bg-primary/5 border-primary/20">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-mono text-primary uppercase tracking-[0.2em] font-bold">Estimated Order Value</span>
            <span className="text-2xl font-mono font-bold text-on-surface">₹{totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          <Info className="w-5 h-5 text-primary/40" />
        </section>

        {/* Advanced Options */}
        <div className="space-y-4">
           <div className="flex justify-between items-center px-1">
             <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">Validity</span>
             <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-widest border-b border-primary/30">Day Order</span>
           </div>
           <div className="flex justify-between items-center px-1">
             <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">Charges</span>
             <span className="text-[10px] font-mono font-bold text-on-surface uppercase tracking-widest">₹0.00 (Paper Trade)</span>
           </div>
        </div>

        {error && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-xl flex items-center gap-3">
             <AlertCircle className="w-5 h-5 text-error" />
             <p className="text-xs text-error font-medium font-mono">{error}</p>
          </div>
        )}
      </main>

      <footer className="p-6 pb-safe border-t border-outline/20 bg-background/80 backdrop-blur-3xl">
        <div ref={containerRef} className="relative h-20 bg-surface-container-high rounded-3xl border border-outline/30 overflow-hidden flex items-center p-2 group">
          <AnimatePresence>
            {success ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-primary text-black font-mono font-black uppercase tracking-[0.2em]"
              >
                <CheckCircle2 className="w-6 h-6 mr-2" /> Order Executed
              </motion.div>
            ) : executing ? (
              <div className="absolute inset-0 flex items-center justify-center bg-surface-container-high z-10">
                 <Loader2 className="w-6 h-6 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <motion.div style={{ opacity }} className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-black uppercase tracking-[0.3em] text-on-surface-variant pointer-events-none">
                  SWIPE TO {type}
                </motion.div>
                <motion.div 
                  drag="x"
                  dragConstraints={{ left: 0, right: swipeWidth }}
                  dragElastic={0.05}
                  onDragEnd={onDragEnd}
                  whileDrag={{ scale: 1.05 }}
                  className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center cursor-grab active:cursor-grabbing transition-colors glow-green",
                    type === 'BUY' ? "bg-primary shadow-[0_0_20px_rgba(0,255,65,0.3)]" : "bg-error shadow-[0_0_20px_rgba(255,59,48,0.3)]"
                  )}
                >
                  <ChevronsRight className={cn("w-8 h-8", type === 'BUY' ? "text-black" : "text-white")} />
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </footer>
    </motion.div>
  );
}
