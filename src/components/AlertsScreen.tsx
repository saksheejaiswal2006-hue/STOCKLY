import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Trash2, TrendingUp, TrendingDown, Clock, Activity, AlertCircle, Loader2 } from 'lucide-react';
import { apiClient, PriceAlert } from '../services/apiClient';
import { usePrice } from '../services/PriceContext';
import { cn } from '../lib/utils';

export function AlertsScreen() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { getPrice } = usePrice();

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const response = await apiClient.getPriceAlerts();
      if (response.data) {
        setAlerts(response.data);
      }
    } catch (err) {
      setError('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await apiClient.deletePriceAlert(id);
      setAlerts(alerts.filter(a => a.id !== id));
    } catch (err) {
      console.error('Failed to delete alert:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">Scanning Alert Matrix...</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 space-y-6 pb-32 pt-4"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tighter">Price Alerts</h1>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest glow-green font-bold">Neural Market Watch</span>
        </div>
        <Bell className="w-5 h-5 text-primary animate-pulse" />
      </div>

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map((alert) => {
            const currentPrice = getPrice(alert.symbol);
            const isTriggered = alert.triggered;
            
            return (
              <motion.div 
                layout
                key={alert.id}
                className={cn(
                  "card-surface p-5 border-outline/20 bg-surface-container-low/40 relative overflow-hidden group",
                  isTriggered && "opacity-60 grayscale-[0.5]"
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4 items-center">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border",
                      alert.condition === 'ABOVE' ? "bg-primary/5 text-primary border-primary/20" : "bg-error/5 text-error border-error/20"
                    )}>
                      {alert.condition === 'ABOVE' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{alert.symbol}</h3>
                      <p className="text-[10px] font-mono text-on-surface-variant uppercase font-bold tracking-widest">
                        Target: ₹{alert.targetPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(alert.id)}
                    className="p-2 hover:bg-error/10 text-on-surface-variant hover:text-error transition-all rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-outline/10">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-mono text-on-surface-variant uppercase font-bold">Current Price</span>
                    <span className="text-sm font-bold font-mono">₹{currentPrice?.toLocaleString() || '---'}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-mono text-on-surface-variant uppercase font-bold">Status</span>
                    <div className={cn(
                      "text-[9px] font-mono font-black uppercase tracking-widest px-2 py-0.5 rounded-full mt-1",
                      isTriggered ? "bg-outline/20 text-on-surface-variant" : "bg-primary/20 text-primary glow-green"
                    )}>
                      {isTriggered ? 'Triggered' : 'Active'}
                    </div>
                  </div>
                </div>

                {isTriggered && (
                  <div className="absolute top-0 right-0 p-1">
                    <div className="px-2 py-0.5 bg-error/10 text-error text-[7px] font-bold uppercase rounded-bl-lg">Historical</div>
                  </div>
                )}
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-20 card-surface border-dashed border-outline/20 bg-transparent opacity-50">
             <Bell className="w-12 h-12 mx-auto mb-4 text-on-surface-variant/30" />
             <p className="font-mono text-xs uppercase tracking-widest">No active price alerts</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
