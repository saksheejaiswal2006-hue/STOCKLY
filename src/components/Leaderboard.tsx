import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Award, ShieldCheck, Flame, Diamond } from 'lucide-react';
import { TRADERS } from '../constants';
import { cn } from '../lib/utils';

export function Leaderboard() {
  const top3 = TRADERS.filter(t => t.rank <= 3);
  const others = TRADERS.filter(t => t.rank > 3 && !t.isMe);
  const me = TRADERS.find(t => t.isMe);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-4xl mx-auto px-4 py-8 space-y-12"
    >
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Leaderboard</h1>
        <div className="flex bg-surface-container-low p-1 rounded-full border border-outline inline-flex">
          {['WEEKLY', 'MONTHLY', 'ALL TIME'].map((tab) => (
            <button 
              key={tab}
              className={cn(
                "px-4 md:px-8 py-2 rounded-full font-mono text-[10px] tracking-widest transition-all",
                tab === 'WEEKLY' ? "bg-surface-bright text-on-surface border border-outline" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="flex justify-center items-end h-64 gap-2 md:gap-4 font-mono">
        {/* Rank 2 */}
        <div className="flex flex-col items-center w-24 md:w-32 group">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }}
            className="flex flex-col items-center mb-2"
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-on-surface-variant overflow-hidden mb-2 shadow-xl">
              <img src={top3.find(t => t.rank === 2)?.avatar} alt="" className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] text-on-surface uppercase tracking-tighter truncate w-full text-center">{top3.find(t => t.rank === 2)?.name}</span>
            <span className="text-[10px] text-primary">+{top3.find(t => t.rank === 2)?.profitPercent}%</span>
          </motion.div>
          <div className="w-full h-24 bg-gradient-to-t from-surface-container-low to-surface-container-high rounded-t-xl border-t border-x border-outline flex justify-center pt-4">
            <span className="text-3xl font-bold text-on-surface-variant/30">2</span>
          </div>
        </div>

        {/* Rank 1 */}
        <div className="flex flex-col items-center w-32 md:w-40 z-10">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1.1 }} transition={{ delay: 0.1 }}
            className="flex flex-col items-center mb-2"
          >
            <Trophy className="w-6 h-6 text-yellow-500 mb-1 drop-shadow-glow" />
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full border-4 border-yellow-500 overflow-hidden mb-2 shadow-[0_0_30px_rgba(234,179,8,0.2)]">
              <img src={top3.find(t => t.rank === 1)?.avatar} alt="" className="w-full h-full object-cover" />
            </div>
            <span className="text-xs font-bold text-on-surface uppercase tracking-tight">{top3.find(t => t.rank === 1)?.name}</span>
            <span className="text-xs font-bold text-primary glow-green">+{top3.find(t => t.rank === 1)?.profitPercent}%</span>
          </motion.div>
          <div className="w-full h-36 bg-gradient-to-t from-yellow-500/10 to-yellow-500/20 rounded-t-xl border-t border-x border-yellow-500/30 flex justify-center pt-4 shadow-[0_-10px_30px_rgba(234,179,8,0.1)]">
            <span className="text-5xl font-bold text-yellow-500/50">1</span>
          </div>
        </div>

        {/* Rank 3 */}
        <div className="flex flex-col items-center w-24 md:w-32">
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}
            className="flex flex-col items-center mb-2"
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-orange-700/50 overflow-hidden mb-2 shadow-xl">
              <img src={top3.find(t => t.rank === 3)?.avatar} alt="" className="w-full h-full object-cover" />
            </div>
            <span className="text-[10px] text-on-surface uppercase tracking-tighter truncate w-full text-center">{top3.find(t => t.rank === 3)?.name}</span>
            <span className="text-[10px] text-primary">+{top3.find(t => t.rank === 3)?.profitPercent}%</span>
          </motion.div>
          <div className="w-full h-16 bg-gradient-to-t from-surface-container-low to-surface-container-high rounded-t-xl border-t border-x border-outline flex justify-center pt-2">
            <span className="text-2xl font-bold text-orange-700/50">3</span>
          </div>
        </div>
      </div>

      {/* User Rank Sticky */}
      {me && (
        <div className="bg-surface-bright border border-secondary/50 rounded-xl p-4 flex items-center shadow-[0_0_20px_rgba(39,146,255,0.15)] relative z-20">
          <div className="w-12 text-center font-mono font-bold text-secondary text-lg">{me.rank}</div>
          <div className="w-10 h-10 rounded-full border border-outline overflow-hidden mr-4 shadow-inner">
            <img src={me.avatar} alt="You" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <div className="font-bold text-on-surface">You</div>
            <div className="flex gap-1.5 mt-1">
              <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
              <Award className="w-3.5 h-3.5 text-on-surface-variant" />
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="font-mono text-primary glow-green">+{me.profitPercent}%</div>
            <div className="font-mono text-[10px] text-on-surface-variant line-through opacity-30 tracking-widest">$4,280 P&L</div>
            <div className="font-mono text-[10px] text-primary opacity-80 uppercase tracking-widest">Active</div>
          </div>
        </div>
      )}

      {/* Table List */}
      <div className="space-y-2">
        <div className="flex items-center px-6 py-2 text-[10px] font-mono text-on-surface-variant uppercase tracking-[0.2em] border-b border-outline">
          <div className="w-10 text-center">Rank</div>
          <div className="flex-1 pl-12">Trader</div>
          <div className="text-right">Profit %</div>
        </div>
        
        {others.map((trader) => (
          <div 
            key={trader.id}
            className="bg-surface border border-outline rounded-xl p-4 flex items-center hover:border-primary/30 transition-all cursor-pointer group"
          >
            <div className="w-10 text-center font-mono text-on-surface-variant group-hover:text-on-surface">{trader.rank}</div>
            <div className="w-10 h-10 rounded-full border border-outline overflow-hidden mr-4 shadow-lg group-hover:scale-105 transition-transform">
              <img src={trader.avatar} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-on-surface text-sm tracking-tight">{trader.name}</div>
              <div className="flex gap-1.5 mt-1">
                {trader.rank === 4 && <Flame className="w-3.5 h-3.5 text-error" />}
                {trader.rank < 10 && <Diamond className="w-3.5 h-3.5 text-secondary" />}
                <ShieldCheck className="w-3.5 h-3.5 text-on-surface-variant" />
              </div>
            </div>
            <div className="text-right text-sm">
              <div className="font-mono text-primary font-bold">+{trader.profitPercent}%</div>
              <div className="font-mono text-[10px] text-on-surface-variant tracking-wider">₹{trader.pnl.toLocaleString()} P&L</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
