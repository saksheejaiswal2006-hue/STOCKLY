import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Settings, 
  ShieldCheck, 
  Wallet, 
  LogOut, 
  ChevronRight, 
  Award, 
  Flame, 
  Zap,
  Globe,
  Bell,
  Lock,
  Headphones,
  AlertCircle,
  Plus,
  X,
  TrendingUp,
  TrendingDown,
  Trash2
} from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import { auth } from '../services/firebase';
import { PROFILE_SECTIONS, APP_VERSION, DEMO_PROFIT_TEXT, DEMO_RANK_TEXT } from '../constants';
import { cn } from '../lib/utils';
import { 
  getPriceAlerts, 
  createPriceAlert, 
  deletePriceAlert, 
  subscribeToPriceAlerts 
} from '../services/priceAlertService';
import { PriceAlert, CreatePriceAlertRequest } from '../services/apiClient';

export function ProfileScreen({ onNavigate }: { onNavigate: (screen: any) => void }) {
  const { user, profile, logout } = useAuth();
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreatePriceAlertRequest>({
    symbol: '',
    targetPrice: 0,
    condition: 'ABOVE',
  });

  // Subscribe to real-time price alerts
  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = subscribeToPriceAlerts(user.uid, (updatedAlerts) => {
      setAlerts(updatedAlerts);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const handleSignOut = async () => {
    await logout();
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createPriceAlert({
        symbol: formData.symbol.toUpperCase().trim(),
        targetPrice: formData.targetPrice,
        condition: formData.condition,
      });

      // Reset form
      setFormData({ symbol: '', targetPrice: 0, condition: 'ABOVE' });
      setShowAlertForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      await deletePriceAlert(alertId);
    } catch (err) {
      console.error('Failed to delete alert:', err);
    }
  };

  const sections = PROFILE_SECTIONS;

  const itemMeta: Record<string, { icon: React.ElementType; color: string }> = {
    'Trading Level': { icon: Zap, color: '#facc15' },
    'Achievements': { icon: Award, color: '#FF9500' },
    'Daily Streak': { icon: Flame, color: '#FF3B30' },
    '2-Factor Auth': { icon: ShieldCheck, color: '#00FF41' },
    'Connected Devices': { icon: Globe, color: '#2792ff' },
    'Privacy Policy': { icon: Lock, color: '#939393' },
    'Help Center': { icon: Headphones, color: '#939393' },
    'Notification Settings': { icon: Bell, color: '#939393' },
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 pt-4 px-4 min-h-screen"
    >
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-2xl font-bold tracking-tighter">Profile</h1>
        <button className="p-2.5 bg-surface-container rounded-xl border border-outline/20">
          <Settings className="w-4 h-4 text-on-surface-variant" />
        </button>
      </header>

      {/* User Card */}
      <section className="card-surface p-6 bg-surface-container-low/40 border-outline/20 mb-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none group-hover:scale-150 transition-transform duration-1000" />
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-primary/30 shadow-[0_0_30px_rgba(0,255,65,0.1)]">
              <img src={user?.photoURL || 'https://github.com/shadcn.png'} alt="User" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-surface-bright rounded-lg border border-outline flex items-center justify-center shadow-lg">
                < Award className="w-4 h-4 text-yellow-500" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
             <h2 className="text-xl font-bold tracking-tight truncate">{user?.displayName || 'Stockly Trader'}</h2>
             <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-mono text-primary font-black uppercase tracking-widest px-2 py-0.5 rounded bg-primary/10 border border-primary/20">Pro Tier</span>
                <span className="text-[10px] font-mono text-on-surface-variant uppercase font-bold">UID: {user?.uid?.slice(0, 8)}...</span>
             </div>
          </div>
        </div>
      </section>

      {/* Grid Stats */}
      <section className="grid grid-cols-2 gap-4 mb-10">
          <div className="card-surface p-4 flex flex-col gap-1 border-outline/20 bg-surface-container-low/30">
              <span className="text-[9px] font-mono text-primary uppercase font-bold tracking-widest">Total P&L</span>
              <span className="text-xl font-bold font-mono tracking-tighter text-primary">{DEMO_PROFIT_TEXT}</span>
          </div>
          <div className="card-surface p-4 flex flex-col gap-1 border-outline/20 bg-surface-container-low/30">
              <span className="text-[9px] font-mono text-secondary uppercase font-bold tracking-widest">Global Rank</span>
              <span className="text-xl font-bold font-mono tracking-tighter text-secondary">{DEMO_RANK_TEXT}</span>
          </div>
      </section>

      {/* Price Alerts Section */}
      <section className="mb-10 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-[0.3em] ml-1">
            Price Alerts
          </h3>
          <button
            onClick={() => setShowAlertForm(!showAlertForm)}
            className="p-2 bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/20 transition-colors"
          >
            {showAlertForm ? (
              <X className="w-4 h-4 text-primary" />
            ) : (
              <Plus className="w-4 h-4 text-primary" />
            )}
          </button>
        </div>

        {/* Alert Form */}
        <AnimatePresence>
          {showAlertForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <form onSubmit={handleCreateAlert} className="card-surface p-4 bg-surface-container-low/40 border-outline/20 space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">
                    Symbol
                  </label>
                  <input
                    type="text"
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                    placeholder="e.g., RELIANCE"
                    className="w-full px-4 py-3 bg-surface-container border border-outline/20 rounded-xl text-sm font-mono focus:outline-none focus:border-primary/50 transition-colors"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">
                    Target Price
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.targetPrice || ''}
                    onChange={(e) => setFormData({ ...formData, targetPrice: parseFloat(e.target.value) || 0 })}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-surface-container border border-outline/20 rounded-xl text-sm font-mono focus:outline-none focus:border-primary/50 transition-colors"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-widest">
                    Condition
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, condition: 'ABOVE' })}
                      className={cn(
                        "py-3 px-4 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider transition-all",
                        formData.condition === 'ABOVE'
                          ? "bg-primary/20 border-primary/40 text-primary"
                          : "bg-surface-container border-outline/20 text-on-surface-variant hover:bg-surface-container-high"
                      )}
                    >
                      <TrendingUp className="w-4 h-4 inline mr-2" />
                      Above
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, condition: 'BELOW' })}
                      className={cn(
                        "py-3 px-4 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider transition-all",
                        formData.condition === 'BELOW'
                          ? "bg-error/20 border-error/40 text-error"
                          : "bg-surface-container border-outline/20 text-on-surface-variant hover:bg-surface-container-high"
                      )}
                    >
                      <TrendingDown className="w-4 h-4 inline mr-2" />
                      Below
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-error/10 border border-error/20 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-error flex-shrink-0" />
                    <span className="text-xs text-error">{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-primary text-on-primary font-mono font-bold uppercase tracking-widest rounded-xl hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Alert'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Alerts List */}
        <div className="card-surface bg-surface-container-low/20 overflow-hidden">
          {alerts.length === 0 ? (
            <div className="p-8 text-center">
              <AlertCircle className="w-12 h-12 text-on-surface-variant/30 mx-auto mb-3" />
              <p className="text-sm text-on-surface-variant">No price alerts set</p>
              <p className="text-xs text-on-surface-variant/60 mt-1">Create an alert to get notified</p>
            </div>
          ) : (
            <div className="divide-y divide-outline/10">
              {alerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={cn(
                    "p-4 flex items-center justify-between group hover:bg-surface-container-low transition-colors",
                    alert.triggered && "bg-primary/5"
                  )}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center border",
                      alert.triggered 
                        ? "bg-primary/20 border-primary/40" 
                        : alert.condition === 'ABOVE'
                        ? "bg-surface-container border-primary/20"
                        : "bg-surface-container border-error/20"
                    )}>
                      {alert.condition === 'ABOVE' ? (
                        <TrendingUp className={cn("w-5 h-5", alert.triggered ? "text-primary" : "text-primary/60")} />
                      ) : (
                        <TrendingDown className={cn("w-5 h-5", alert.triggered ? "text-error" : "text-error/60")} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-on-surface tracking-tight">{alert.symbol}</span>
                        {alert.triggered && (
                          <span className="text-[8px] font-mono font-black uppercase tracking-widest px-2 py-0.5 rounded bg-primary/20 border border-primary/30 text-primary">
                            Triggered
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-on-surface-variant uppercase font-bold mt-0.5">
                        {alert.condition} ₹{alert.targetPrice.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="p-2 bg-error/10 border border-error/20 rounded-lg hover:bg-error/20 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4 text-error" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Menu Sections */}
      <div className="space-y-10">
        {sections.map((section, idx) => (
          <section key={idx} className="space-y-4">
             <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-[0.3em] ml-1">{section.title}</h3>
             <div className="card-surface divide-y divide-outline/10 bg-surface-container-low/20 overflow-hidden">
                {section.items.map((item, i) => (
                  <button 
                    key={i}
                    onClick={() => {
                      if (item.label === 'Notification Settings') {
                        onNavigate('ALERTS');
                      }
                    }}
                    className="w-full p-4 flex items-center justify-between group hover:bg-surface-container-low transition-colors"
                  >
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center border border-outline/20 group-hover:scale-110 transition-transform">
                           {(() => { const m = itemMeta[item.label]; const Icon = m?.icon; return Icon ? <Icon className="w-5 h-5" style={{ color: m.color }} /> : null; })()}
                       </div>
                       <div className="text-left">
                          <div className="text-sm font-bold text-on-surface tracking-tight">{item.label}</div>
                          {item.value && <div className="text-[10px] font-mono text-on-surface-variant uppercase font-bold mt-0.5">{item.value}</div>}
                       </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-on-surface-variant opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
             </div>
          </section>
        ))}
      </div>

      <button 
        onClick={handleSignOut}
        className="w-full mt-12 py-4 flex items-center justify-center gap-3 bg-error/10 border border-error/20 text-error font-mono font-black uppercase tracking-widest rounded-2xl hover:bg-error/20 transition-all active:scale-[0.98]"
      >
        <LogOut className="w-5 h-5" /> Sign Out from Neural Link
      </button>

      <div className="py-10 text-center">
         <p className="text-[10px] font-mono text-on-surface-variant/30 uppercase tracking-[0.4em]">{APP_VERSION}</p>
      </div>
    </motion.div>
  );
}
