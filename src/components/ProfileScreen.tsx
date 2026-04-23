import React from 'react';
import { motion } from 'motion/react';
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
  Headphones
} from 'lucide-react';
import { useAuth } from '../services/AuthContext';
import { auth } from '../services/firebase';
import { cn } from '../lib/utils';

export function ProfileScreen() {
  const { user, profile } = useAuth();

  const handleSignOut = () => {
    auth.signOut();
  };

  const sections = [
    {
      title: 'Experience',
      items: [
        { label: 'Trading Level', value: 'Level 14', icon: Zap, color: '#facc15' },
        { label: 'Achievements', value: '8 Unlocked', icon: Award, color: '#FF9500' },
        { label: 'Daily Streak', value: '12 Days', icon: Flame, color: '#FF3B30' },
      ]
    },
    {
      title: 'Security',
      items: [
        { label: '2-Factor Auth', value: 'Enabled', icon: ShieldCheck, color: '#00FF41' },
        { label: 'Connected Devices', value: '1 Active', icon: Globe, color: '#2792ff' },
        { label: 'Privacy Policy', icon: Lock, color: '#939393' },
      ]
    },
    {
      title: 'Support',
      items: [
        { label: 'Help Center', icon: Headphones, color: '#939393' },
        { label: 'Notification Settings', icon: Bell, color: '#939393' },
      ]
    }
  ];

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
              <span className="text-xl font-bold font-mono tracking-tighter text-primary">+₹12,450.50</span>
          </div>
          <div className="card-surface p-4 flex flex-col gap-1 border-outline/20 bg-surface-container-low/30">
              <span className="text-[9px] font-mono text-secondary uppercase font-bold tracking-widest">Global Rank</span>
              <span className="text-xl font-bold font-mono tracking-tighter text-secondary">#142</span>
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
                    className="w-full p-4 flex items-center justify-between group hover:bg-surface-container-low transition-colors"
                  >
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center border border-outline/20 group-hover:scale-110 transition-transform">
                          <item.icon className="w-5 h-5" style={{ color: item.color }} />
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
         <p className="text-[10px] font-mono text-on-surface-variant/30 uppercase tracking-[0.4em]">Stockly v2.4.0 (Enterprise)</p>
      </div>
    </motion.div>
  );
}
