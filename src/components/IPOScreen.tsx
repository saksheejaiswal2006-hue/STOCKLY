import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Rocket, Calendar, Users, BarChart3, ChevronRight, Info, Search, Timer, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { IPOItem, apiClient } from '../services/apiClient';
import { LOADING_TEXTS } from '../constants';

export function IPOScreen() {
  const [activeTab, setActiveTab] = useState<'OPEN' | 'UPCOMING'>('OPEN');
  const [ipos, setIpos] = useState<IPOItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchIPOs = async () => {
      const response = await apiClient.getIPOs();
      if (response.data) {
        setIpos(response.data);
      }
      setLoading(false);
    };
    fetchIPOs();
  }, []);

  const filteredIPOs = ipos.filter(ipo => 
    activeTab === 'OPEN' ? ipo.status === 'OPEN' : ipo.status === 'UPCOMING'
  );

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-4">
        <Activity className="w-8 h-8 animate-spin text-primary" />
        <span className="font-mono text-xs text-on-surface-variant uppercase tracking-widest">{LOADING_TEXTS.ipo}</span>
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
          <h1 className="text-2xl font-bold tracking-tighter">IPO Hub</h1>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest glow-green font-bold">Invest in the future</span>
         </div>
         <Timer className="w-5 h-5 text-on-surface-variant animate-pulse" />
      </div>

      {/* Stats Overview */}
      <section className="grid grid-cols-2 gap-3 h-24">
         <div className="card-surface bg-surface-container-low p-4 flex flex-col justify-center border-outline/20">
            <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Live IPOs</span>
            <span className="text-2xl font-bold font-mono tracking-tighter text-primary">{ipos.filter(i => i.status === 'OPEN').length}</span>
         </div>
         <div className="card-surface bg-surface-container-low p-4 flex flex-col justify-center border-outline/20">
            <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Total Raised</span>
            <span className="text-xl font-bold font-mono tracking-tighter text-[#FF9500]">₹12,450 Cr</span>
         </div>
      </section>

      {/* Tab Switcher */}
      <section className="flex bg-surface-container rounded-2xl p-1 border border-outline/20">
        {[
          { id: 'OPEN', label: 'Ongoing', count: ipos.filter(i => i.status === 'OPEN').length },
          { id: 'UPCOMING', label: 'Upcoming', count: ipos.filter(i => i.status === 'UPCOMING').length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex-1 py-3 rounded-xl font-mono text-[10px] font-bold uppercase tracking-widest transition-all relative overflow-hidden",
              activeTab === tab.id 
                ? "bg-surface-container-high text-on-surface shadow-sm border border-outline/30" 
                : "text-on-surface-variant hover:text-on-surface"
            )}
          >
            <div className="flex items-center justify-center gap-2">
              {tab.label}
              <span className={cn(
                "px-1.5 py-0.5 rounded-full text-[8px]",
                activeTab === tab.id ? "bg-primary text-black" : "bg-outline/20"
              )}>{tab.count}</span>
            </div>
          </button>
        ))}
      </section>

      {/* IPO List */}
      <div className="space-y-4">
        {filteredIPOs.length > 0 ? filteredIPOs.map((ipo, i) => (
          <motion.div 
            layout
            key={ipo.id} 
            className="card-surface p-5 bg-surface-container-low/40 border-outline/20 hover:border-primary/40 transition-all group cursor-pointer active:scale-[0.99]"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-surface-container border border-outline/30 flex items-center justify-center text-xl font-bold group-hover:scale-105 transition-transform">
                  {ipo.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-lg group-hover:text-primary transition-colors">{ipo.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Limit: ₹{ipo.minInvest.toLocaleString()}</span>
                    <span className="w-1 h-1 bg-outline/40 rounded-full"></span>
                    <span className="text-[10px] font-mono text-secondary uppercase tracking-widest font-bold">{ipo.band}</span>
                  </div>
                </div>
              </div>
              <button className="p-2 rounded-lg bg-surface-container border border-outline/20 text-on-surface-variant hover:text-primary transition-all">
                <Info className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-outline/10">
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-[#FF00FF]" />
                <div className="flex flex-col">
                  <span className="text-[8px] font-mono text-on-surface-variant uppercase font-bold">Subscription</span>
                  <span className="text-xs font-bold font-mono text-[#FF00FF]">{ipo.sub || 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-[#FF9500]" />
                <div className="flex flex-col">
                  <span className="text-[8px] font-mono text-on-surface-variant uppercase font-bold">Listing Date</span>
                  <span className="text-xs font-bold font-mono text-[#FF9500]">{ipo.closes || 'TBA'}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-3">
               <button className="flex-1 py-3 rounded-xl border border-outline/30 font-mono text-[9px] font-black uppercase tracking-widest text-on-surface-variant hover:text-white transition-all">View Details</button>
               <button className={cn(
                 "flex-[1.5] py-3 rounded-xl font-mono text-[9px] font-black uppercase tracking-widest transition-all glow-green",
                 ipo.status === 'OPEN' ? "bg-primary text-black" : "bg-outline/20 text-on-surface-variant cursor-not-allowed"
               )}>
                 {ipo.status === 'OPEN' ? 'Apply Now' : 'Track Listing'}
               </button>
            </div>
          </motion.div>
        )) : (
          <div className="text-center py-20 card-surface border-dashed border-outline/20 bg-transparent opacity-50">
             <Rocket className="w-12 h-12 mx-auto mb-4 text-on-surface-variant/30" />
             <p className="font-mono text-xs uppercase tracking-widest">No IPOs currently in this stage</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
