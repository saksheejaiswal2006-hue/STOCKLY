import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Trash2, 
  CheckCircle2, 
  Rocket, 
  TrendingUp, 
  AlertCircle, 
  ChevronLeft,
  Settings,
  MoreVertical
} from 'lucide-react';
import { collection, query, where, orderBy, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Notification } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { useAuth } from '../services/AuthContext';

export function NotificationsScreen() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    if (user.uid === 'demo-user-shashwat') {
      setNotifications([
        {
          id: 'notif-1',
          type: 'SYSTEM',
          title: 'Welcome to Stockly',
          message: 'Your guest account is active. Explore the markets and test out trading features!',
          read: false,
          timestamp: { toDate: () => new Date() } as any,
          userId: user.uid
        },
        {
          id: 'notif-2',
          type: 'TRADE',
          title: 'Neural Link Connected',
          message: 'The AI Prediction Engine is fully calibrated and ready to analyze market trends.',
          read: false,
          timestamp: { toDate: () => new Date(Date.now() - 3600000) } as any,
          userId: user.uid
        }
      ]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const items = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as Notification));
      setNotifications(items);
      setLoading(false);
    }, (error) => {
      console.error("Notification listener error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const deleteNotification = async (id: string) => {
    await deleteDoc(doc(db, 'notifications', id));
  };

  const getIcon = (type: Notification['type'], read: boolean) => {
    const className = cn("w-5 h-5", read ? "text-on-surface-variant opacity-40" : "text-primary");
    switch (type) {
      case 'ORDER': return <CheckCircle2 className={className} />;
      case 'IPO': return <Rocket className={className} />;
      case 'PRICE_ALERT': return <TrendingUp className={className} />;
      default: return <AlertCircle className={className} />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32 pt-4 px-4 min-h-screen"
    >
      <header className="flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tighter">Notifications</h1>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest font-bold">Stay Updated</span>
        </div>
        <div className="flex gap-2">
           <button className="p-2.5 bg-surface-container rounded-xl border border-outline/20">
              <Settings className="w-4 h-4 text-on-surface-variant" />
           </button>
        </div>
      </header>

      {loading ? (
        <div className="py-20 flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin shadow-[0_0_15px_rgba(0,255,65,0.2)]" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-on-surface-variant">Syncing Alerts...</span>
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {notifications.map((n) => (
              <motion.div 
                key={n.id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  "card-surface p-4 border border-outline/20 relative overflow-hidden transition-all",
                  n.read ? "bg-surface-container-low/20" : "bg-primary/5 border-primary/30 shadow-[0_0_20px_rgba(0,255,65,0.05)]"
                )}
                onClick={() => !n.read && markAsRead(n.id)}
              >
                {!n.read && (
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 rounded-full blur-2xl" />
                )}
                
                <div className="flex gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center border",
                    n.read ? "bg-surface-container border-outline/20" : "bg-primary/10 border-primary/30"
                  )}>
                    {getIcon(n.type, n.read)}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h3 className={cn("text-xs font-bold font-mono tracking-tight", n.read ? "text-on-surface-variant" : "text-on-surface")}>
                        {n.title}
                      </h3>
                      <span className="text-[8px] font-mono text-on-surface-variant uppercase opacity-50">
                        {n.timestamp?.toDate ? format(n.timestamp.toDate(), 'HH:mm') : 'Now'}
                      </span>
                    </div>
                    <p className={cn("text-[11px] leading-relaxed", n.read ? "text-on-surface-variant/60" : "text-on-surface-variant font-medium")}>
                      {n.message}
                    </p>
                    <div className="flex justify-end gap-2 pt-2">
                       <button 
                         onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                         className="p-1 text-on-surface-variant/40 hover:text-error transition-colors"
                       >
                         <Trash2 className="w-3.5 h-3.5" />
                       </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="py-32 flex flex-col items-center gap-4 card-surface border-dashed border-outline/20 bg-transparent text-center px-8">
           <Bell className="w-12 h-12 text-on-surface-variant/20" />
           <div className="space-y-1">
              <h3 className="font-bold text-on-surface tracking-tight uppercase text-sm">Quiet Market</h3>
              <p className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest leading-loose">
                You're all caught up. <br/> Alerts will appear here.
              </p>
           </div>
        </div>
      )}
    </motion.div>
  );
}
