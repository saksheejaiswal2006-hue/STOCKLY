import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ClipboardList,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import { apiClient } from '../services/apiClient';
import { cn } from '../lib/utils';

interface Transaction {
  id: string;
  symbol: string;
  name?: string;
  type: 'BUY' | 'SELL';
  side: 'BUY' | 'SELL';
  qty: number;
  price: number;
  cost: number;
  timestamp: string;
}

export function OrdersScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const response = await apiClient.getTransactions();
      if (response.data) {
        setOrders(response.data);
      }
    } catch (e) {
      console.error('Failed to fetch orders:', e);
    }
    setLoading(false);
  };

  const side = (o: Transaction) => o.type || o.side;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 min-h-screen pt-4"
    >
      <div className="px-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter">Order History</h1>
          <button onClick={fetchOrders} className="text-[10px] font-mono text-primary hover:underline uppercase tracking-widest font-bold">Refresh</button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest">Syncing Order Book...</span>
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-2">
            {orders.map((order) => {
              const isBuy = side(order) === 'BUY';
              return (
                <div key={order.id} className="card-surface p-4 border-outline/20 bg-surface-container-low/40">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-bold border",
                        isBuy ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                      )}>
                        {isBuy ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-on-surface tracking-tight">{order.symbol}</span>
                          <span className={cn(
                            "text-[9px] font-mono px-1.5 py-0.5 rounded bg-surface-container border border-outline/30 uppercase font-bold",
                            isBuy ? "text-primary" : "text-error"
                          )}>
                            {isBuy ? 'BUY' : 'SELL'}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-on-surface-variant mt-0.5">
                          {order.name || order.symbol} · {order.qty} Shares @ ₹{order.price?.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold font-mono">₹{(order.cost || order.qty * order.price || 0).toLocaleString('en-IN')}</span>
                      <div className="text-[9px] font-mono text-on-surface-variant mt-1">
                        {order.timestamp ? formatTimestamp(order.timestamp) : 'Just now'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 space-y-4 card-surface border-dashed">
            <ClipboardList className="w-12 h-12 text-on-surface-variant/30" />
            <div className="text-center">
              <h3 className="font-bold text-on-surface">No Orders Found</h3>
              <p className="text-xs text-on-surface-variant mt-1">Your trading history is empty. Start by exploring the markets.</p>
            </div>
            <button
              onClick={() => onNavigate?.('MARKETS')}
              className="mt-4 px-6 py-2 bg-primary text-black font-mono font-bold text-[10px] rounded-lg uppercase tracking-widest glow-green transition-transform active:scale-95"
            >
              Explore Stocks
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return 'Just now';
    return d.toLocaleString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return 'Just now';
  }
}
