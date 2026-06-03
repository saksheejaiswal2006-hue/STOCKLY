import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { Header, BottomNav } from './components/Navigation';
import { Home } from './components/Home';
import { Portfolio } from './components/Portfolio';
import { IPOScreen } from './components/IPOScreen';
import { Leaderboard } from './components/Leaderboard';
import { StockDetail } from './components/StockDetail';
import { Onboarding } from './components/Onboarding';
import { Stock } from './types';

import { AcademyScreen } from './components/Academy';
import { Markets } from './components/Markets';
import { OrdersScreen } from './components/OrdersScreen';
import { WatchlistScreen } from './components/WatchlistScreen';
import { SearchScreen } from './components/SearchScreen';
import { NotificationsScreen } from './components/NotificationsScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { AlertsScreen } from './components/AlertsScreen';
import { AuthProvider, useAuth } from './services/AuthContext';
import { PriceProvider } from './services/PriceContext';
import { ToastProvider, useToast } from './services/ToastContext';
import { NotificationToast } from './components/NotificationToast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { signInWithGoogle } from './services/firebase';
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from './services/firebase';

import { Screen } from './types';

function AppContent() {
  const { user, profile, loading: authLoading } = useAuth();
  const { showSuccess, showInfo, showWarning } = useToast();
  const [activeScreen, setActiveScreen] = useState<Screen>('ONBOARDING');
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [prevScreen, setPrevScreen] = useState<Screen | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user && activeScreen === 'ONBOARDING') {
      setActiveScreen('HOME');
    }
  }, [user, activeScreen]);

  // Listen for new notifications and show toasts
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    let isFirstLoad = true;
    const unsubscribe = onSnapshot(q, (snapshot) => {
      // Count unread notifications
      const unread = snapshot.docs.filter(doc => !doc.data().read).length;
      setUnreadCount(unread);

      // Show toast for new notifications (skip first load to avoid showing old notifications)
      if (!isFirstLoad) {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const notification = change.doc.data();
            
            // Show toast based on notification type
            switch (notification.type) {
              case 'PRICE_ALERT':
                showWarning(notification.title, notification.message);
                break;
              case 'ORDER':
                showSuccess(notification.title, notification.message);
                break;
              case 'IPO':
                showInfo(notification.title, notification.message);
                break;
              default:
                showInfo(notification.title, notification.message);
            }
          }
        });
      }
      isFirstLoad = false;
    });

    return () => unsubscribe();
  }, [user, showSuccess, showInfo, showWarning]);

  if (authLoading && activeScreen !== 'ONBOARDING') {
    return <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin shadow-[0_0_15px_rgba(0,255,65,0.2)]" />
      <span className="font-mono text-[10px] text-primary uppercase tracking-[0.3em] active:animate-pulse">Accessing Neural Link...</span>
    </div>;
  }

  const handleNavigate = (screen: string) => {
    setPrevScreen(activeScreen);
    setActiveScreen(screen as Screen);
    setSelectedStock(null);
  };

  const handleSelectStock = (stock: Stock) => {
    setSelectedStock(stock);
    setPrevScreen(activeScreen);
    setActiveScreen('DETAIL');
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'ONBOARDING':
        return <Onboarding onComplete={() => setActiveScreen('HOME')} />;
      case 'HOME':
        return <Home onSelectStock={handleSelectStock} onNavigate={handleNavigate} />;
      case 'MARKETS':
        return <Markets onSelectStock={handleSelectStock} />;
      case 'ORDERS':
        return <OrdersScreen onNavigate={handleNavigate} />;
      case 'PORTFOLIO':
        return <Portfolio />;
      case 'WATCHLIST':
        return <WatchlistScreen onSelectStock={handleSelectStock} />;
      case 'IPO':
        return <IPOScreen />;
      case 'LEADERBOARD':
        return <Leaderboard />;
      case 'ACADEMY':
        return <AcademyScreen onNavigate={handleNavigate} />;
      case 'SEARCH':
        return <SearchScreen onClose={() => setActiveScreen(prevScreen || 'HOME')} onSelectStock={handleSelectStock} />;
      case 'NOTIFICATIONS':
        return <NotificationsScreen />;
      case 'PROFILE':
        return <ProfileScreen onNavigate={handleNavigate} />;
      case 'ALERTS':
        return <AlertsScreen />;
      case 'DETAIL':
        return selectedStock ? (
          <StockDetail stock={selectedStock} onBack={() => setActiveScreen(prevScreen || 'HOME')} />
        ) : <Home onSelectStock={handleSelectStock} onNavigate={handleNavigate} />;
      default:
        return <Home onSelectStock={handleSelectStock} onNavigate={handleNavigate} />;
    }
  };

  const hideChrome = activeScreen === 'DETAIL' || activeScreen === 'ONBOARDING' || activeScreen === 'SEARCH';

  return (
    <div className="min-h-screen bg-background text-on-surface selection:bg-primary-container selection:text-on-primary-container">
      {!hideChrome && <Header onNavigate={handleNavigate} unreadCount={unreadCount} />}
      
      <main className={!hideChrome ? "pt-16 pb-24 md:pb-8" : ""}>
        <AnimatePresence mode="wait">
          <React.Fragment key={activeScreen + (selectedStock?.id || '')}>
            {renderScreen()}
          </React.Fragment>
        </AnimatePresence>
      </main>

      {!hideChrome && (
        <BottomNav activeItem={activeScreen} onNavigate={handleNavigate} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ErrorBoundary>
          <PriceProvider>
            <ToastProvider>
              <AppContent />
              <NotificationToast />
            </ToastProvider>
          </PriceProvider>
        </ErrorBoundary>
      </AuthProvider>
    </ErrorBoundary>
  );
}
