import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Award, ShieldCheck, Flame, Diamond, Activity, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { apiClient, LeaderboardEntry } from '../services/apiClient';
import { useAuth } from '../services/AuthContext';
import { AVATAR_URL_TEMPLATE, LEADERBOARD_TABS } from '../constants';

export function Leaderboard() {
  const { user } = useAuth();
  const [traders, setTraders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('ALL TIME');

  useEffect(() => {
    const fetchBoard = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.getLeaderboard();
        if (response.data) {
          setTraders(response.data);
        } else if (response.error) {
          setError(response.error);
        }
      } catch (err) {
        setError('Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };
    fetchBoard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">Scanning Global Rankings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <AlertCircle className="w-12 h-12 text-error" />
        <p className="font-mono text-sm text-on-surface-variant">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-primary text-black font-mono font-bold text-xs uppercase rounded-lg">Retry</button>
      </div>
    );
  }

  const top3 = traders.filter(t => t.rank <= 3);
  const others = traders.filter(t => t.rank > 3);
  const me = traders.find(t => t.uid === user?.uid);

  const getAvatar = (uid: string) => AVATAR_URL_TEMPLATE.replace('${uid}', uid);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-12 pb-32"
    >
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Leaderboard</h1>
        <div className="flex bg-surface-container-low p-1 rounded-full border border-outline inline-flex">
          {LEADERBOARD_TABS.map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 md:px-8 py-2 rounded-full font-mono text-[10px] tracking-widest transition-all",
                tab.id === activeTab ? "bg-surface-bright text-on-surface border border-outline" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="flex justify-center items-end h-64 gap-2 md:gap-4 font-mono">
        {/* Rank 2 */}
        <div className="flex flex-col items-center w-24 md:w-32 group">
          {top3[1] && (
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }}
              className="flex flex-col items-center mb-2"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-on-surface-variant overflow-hidden mb-2 shadow-xl bg-surface-container">
                <img src={getAvatar(top3[1].uid)} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="text-[10px] text-on-surface uppercase tracking-tighter truncate w-full text-center font-bold">{top3[1].name}</span>
              <span className="text-[10px] text-primary">₹{(top3[1].totalValue/1000).toFixed(1)}K</span>
            </motion.div>
          )}
          <div className="w-full h-24 bg-gradient-to-t from-surface-container-low to-surface-container-high rounded-t-xl border-t border-x border-outline flex justify-center pt-4">
            <span className="text-3xl font-bold text-on-surface-variant/30">2</span>
          </div>
        </div>

        {/* Rank 1 */}
        <div className="flex flex-col items-center w-32 md:w-40 z-10">
          {top3[0] && (
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1.1 }} transition={{ delay: 0.1 }}
              className="flex flex-col items-center mb-2"
            >
              <Trophy className="w-6 h-6 text-yellow-500 mb-1 drop-shadow-glow" />
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-yellow-500 overflow-hidden mb-2 shadow-[0_0_30px_rgba(234,179,8,0.2)] bg-surface-container">
                <img src={getAvatar(top3[0].uid)} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-bold text-on-surface uppercase tracking-tight">{top3[0].name}</span>
              <span className="text-xs font-bold text-primary glow-green">₹{(top3[0].totalValue/1000).toFixed(1)}K</span>
            </motion.div>
          )}
          <div className="w-full h-36 bg-gradient-to-t from-yellow-500/10 to-yellow-500/20 rounded-t-xl border-t border-x border-yellow-500/30 flex justify-center pt-4 shadow-[0_-10px_30px_rgba(234,179,8,0.1)]">
            <span className="text-5xl font-bold text-yellow-500/50">1</span>
          </div>
        </div>

        {/* Rank 3 */}
        <div className="flex flex-col items-center w-24 md:w-32">
          {top3[2] && (
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}
              className="flex flex-col items-center mb-2"
            >
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-orange-700/50 overflow-hidden mb-2 shadow-xl bg-surface-container">
                <img src={getAvatar(top3[2].uid)} alt="" className="w-full h-full object-cover" />
              </div>
              <span className="text-[10px] text-on-surface uppercase tracking-tighter truncate w-full text-center font-bold">{top3[2].name}</span>
              <span className="text-[10px] text-primary">₹{(top3[2].totalValue/1000).toFixed(1)}K</span>
            </motion.div>
          )}
          <div className="w-full h-16 bg-gradient-to-t from-surface-container-low to-surface-container-high rounded-t-xl border-t border-x border-outline flex justify-center pt-2">
            <span className="text-2xl font-bold text-orange-700/50">3</span>
          </div>
        </div>
      </div>

      {/* User Rank Sticky */}
      {me && (
        <div className="bg-surface-bright border border-primary/50 rounded-2xl p-5 flex items-center shadow-[0_0_40px_rgba(0,255,65,0.15)] relative z-20 glow-green">
          <div className="w-12 text-center font-mono font-black text-primary text-xl">#{me.rank}</div>
          <div className="w-12 h-12 rounded-xl border-2 border-primary/30 overflow-hidden mr-4 shadow-inner bg-surface-container">
            <img src={getAvatar(me.uid)} alt="You" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <div className="font-black text-on-surface uppercase tracking-tight">You</div>
            <div className="flex gap-2 mt-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <div className="text-[9px] font-mono font-black text-primary uppercase tracking-[0.2em] px-2 py-0.5 bg-primary/10 rounded border border-primary/20">Active Trader</div>
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="font-mono text-xl font-black text-primary tracking-tighter">₹{me.totalValue.toLocaleString()}</div>
            <div className="font-mono text-[9px] font-black text-primary uppercase tracking-widest mt-1">Net Worth</div>
          </div>
        </div>
      )}

      {/* Table List */}
      <div className="space-y-3">
        <div className="flex items-center px-6 py-2 text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.3em] border-b border-outline/10">
          <div className="w-10 text-center">Rank</div>
          <div className="flex-1 pl-12">Trader</div>
          <div className="text-right">Net Worth</div>
        </div>
        
        {others.map((trader) => (
          <div 
            key={trader.uid}
            className={cn(
              "card-surface p-4 flex items-center hover:border-primary/30 transition-all cursor-pointer group bg-surface-container-low/40",
              trader.uid === user?.uid && "border-primary/50 bg-primary/5"
            )}
          >
            <div className="w-10 text-center font-mono font-black text-on-surface-variant group-hover:text-primary transition-colors text-lg">
              {trader.rank}
            </div>
            <div className="w-12 h-12 rounded-xl border border-outline/20 overflow-hidden mx-4 shadow-lg group-hover:scale-105 transition-transform bg-surface-container">
              <img src={getAvatar(trader.uid)} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-on-surface text-base tracking-tight leading-none mb-1.5">{trader.name || 'Anonymous'}</div>
              <div className="flex gap-1.5">
                {trader.rank <= 5 && <Flame className="w-3.5 h-3.5 text-error" />}
                {trader.rank <= 10 && <Diamond className="w-3.5 h-3.5 text-secondary" />}
                <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant/40" />
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-on-surface font-black text-sm tracking-tighter group-hover:text-primary transition-colors">
                ₹{trader.totalValue.toLocaleString()}
              </div>
              <div className={cn(
                "font-mono text-[9px] font-bold uppercase tracking-widest mt-0.5",
                trader.pnl >= 0 ? "text-primary" : "text-error"
              )}>
                {trader.pnl >= 0 ? '+' : ''}{trader.pnl.toLocaleString()} P&L
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
