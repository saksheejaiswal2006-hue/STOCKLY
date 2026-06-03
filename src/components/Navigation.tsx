import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutGrid, 
  Wallet, 
  Rocket, 
  Trophy, 
  BookOpen, 
  Bell, 
  User, 
  Search, 
  ClipboardList,
  BarChart3,
  Activity,
  UserCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Screen } from '../types';
import { NAV_TABS } from '../constants';

export function Header({ 
  onNavigate,
  unreadCount = 0
}: { 
  onNavigate: (s: Screen) => void,
  unreadCount?: number
}) {
  return (
    <header className="fixed top-0 left-0 w-full z-50 h-16 bg-background/80 backdrop-blur-3xl border-b border-outline/10 px-4 flex items-center justify-between">
      <div className="flex items-center gap-2" onClick={() => onNavigate('HOME')}>
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-black text-black">S</div>
        <span className="text-xl font-black tracking-tighter text-on-surface">STOCKLY</span>
      </div>
      
      <div className="flex items-center gap-1">
        <button 
          onClick={() => onNavigate('SEARCH')}
          className="p-2.5 text-on-surface-variant hover:text-primary transition-all active:scale-90"
        >
          <Search className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onNavigate('NOTIFICATIONS')}
          className="p-2.5 text-on-surface-variant hover:text-primary transition-all active:scale-90 relative"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border border-background animate-pulse shadow-[0_0_8px_rgba(0,255,65,0.5)]" />
          )}
        </button>
        <button 
          onClick={() => onNavigate('PROFILE')}
          className="p-2 text-on-surface-variant hover:text-primary transition-all active:scale-90 ml-1"
        >
          <UserCircle className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
}

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
  color?: string;
  [key: string]: any;
}

function NavItem({ icon: Icon, label, active, onClick, color = "#00FF41" }: NavItemProps) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 flex-1 transition-all group relative",
        active ? "text-on-surface" : "text-on-surface-variant"
      )}
    >
      <div className={cn(
        "relative p-1.5 rounded-xl transition-all group-active:scale-75",
        active ? "bg-surface-container shadow-[0_0_15px_rgba(0,255,65,0.05)]" : "bg-transparent opacity-60"
      )}>
        <Icon 
          className={cn("w-5 h-5 transition-transform", active && "scale-110")} 
          style={{ color: active ? color : 'currentColor' }} 
        />
        {active && (
          <motion.div 
            layoutId="navGlow"
            className="absolute inset-0 bg-primary/10 blur-xl rounded-full"
          />
        )}
      </div>
      <span className={cn(
        "text-[8px] font-mono font-black uppercase tracking-[0.2em] transition-all",
        active ? "opacity-100" : "opacity-40"
      )}>
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="navTab"
          className="absolute -top-1 w-8 h-1 bg-primary rounded-full glow-green"
        />
      )}
    </button>
  );
}

export function BottomNav({ activeItem, onNavigate }: { activeItem: string, onNavigate: (screen: Screen) => void }) {
  const iconMap: Record<string, React.ElementType> = {
    HOME: LayoutGrid, MARKETS: Activity, ORDERS: ClipboardList,
    PORTFOLIO: Wallet, ACADEMY: BookOpen,
  };
  const tabs = NAV_TABS.map(t => ({ ...t, icon: iconMap[t.id] }));

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 bg-background/80 backdrop-blur-3xl border-t border-outline/10 flex items-center justify-around h-20 px-2 pb-safe">
      {tabs.map((tab) => (
        <NavItem 
          key={tab.id}
          icon={tab.icon}
          label={tab.label}
          active={activeItem === tab.id}
          onClick={() => onNavigate(tab.id as Screen)}
          color={tab.color}
        />
      ))}
    </nav>
  );
}
