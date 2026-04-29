import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import { Order, OrderStatus } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

export function OrdersScreen({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | 'ALL'>('ALL');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    if (user.uid === 'demo-user-shashwat') {
      // Mock orders for demo mode
      setOrders([
        {
          id: 'demo-1',
          symbol: 'AAPL',
          status: 'EXECUTED',
          qty: 10,
          filledQty: 10,
          type: 'MARKET',
          side: 'BUY',
          price: 150.00,
          timestamp: { toDate: () => new Date(Date.now() - 3600000) }
        } as any,
        {
          id: 'demo-2',
          symbol: 'TSLA',
          status: 'EXECUTED',
          qty: 5,
          filledQty: 5,
          type: 'MARKET',
          side: 'BUY',
          price: 200.00,
          timestamp: { toDate: () => new Date(Date.now() - 7200000) }
        } as any
      ]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const items = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        // Mocking status as EXECUTED since existing transactions are basically executed
        status: 'EXECUTED', 
        filledQty: d.data().shares,
        qty: d.data().shares,
        type: d.data().type === 'BUY' ? 'MARKET' : 'MARKET'
      } as any));
      setOrders(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredOrders = filter === 'ALL' ? orders : orders.filter(o => o.status === filter);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 min-h-screen pt-4"
    >
      <div className="px-4 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter">Orders</h1>
          <div className="flex bg-surface-container rounded-xl p-1 border border-outline/20">
            {['ALL', 'PENDING', 'EXECUTED'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s as any)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all uppercase",
                  filter === s ? "bg-surface-container-high text-on-surface border border-outline shadow-sm" : "text-on-surface-variant hover:text-white"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
             <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
             <span className="font-mono text-[10px] text-on-surface-variant uppercase tracking-widest">Syncing Order Book...</span>
          </div>
        ) : filteredOrders.length > 0 ? (
          <div className="space-y-3">
            {filteredOrders.map((order, i) => (
              <div key={order.id} className="card-surface p-4 space-y-3 border-outline/20 bg-surface-container-low/40">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-bold border",
                      (order as any).type === 'BUY' ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                    )}>
                      {(order as any).side === 'BUY' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-on-surface tracking-tight">{order.symbol}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-surface-container border border-outline/30 text-on-surface-variant uppercase">{order.status}</span>
                      </div>
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase mt-0.5">
                        {order.qty} Shares · ₹{(order as any).price}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold font-mono">₹{(order.qty * (order as any).price).toLocaleString('en-IN')}</span>
                    <div className="text-[9px] font-mono text-on-surface-variant uppercase mt-1">
                      {order.timestamp?.toDate ? format(order.timestamp.toDate(), 'HH:mm | dd MMM') : 'Just now'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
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
