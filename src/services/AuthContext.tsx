import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, ensureUserProfile, Holding } from './tradeService';
import { apiClient } from './apiClient';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  holdings: Holding[];
  loading: boolean;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  holdings: [],
  loading: true,
  loginAsGuest: () => {},
  logout: async () => {},
  refreshProfile: async () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(localStorage.getItem('stockly_demo') === 'true');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);
  const guestInitDone = useRef(false);

  const refreshFromPortfolio = useCallback(async () => {
    if (!user) return;
    try {
      const response = await apiClient.getPortfolio();
      const data = response.data;
      if (data) {
        setProfile(prev => prev ? {
          ...prev,
          balance: data.balance,
          totalProfit: (data.unrealizedPnl || 0) + (data.realizedPnl || 0),
        } : {
          uid: user.uid,
          displayName: 'Guest Trader',
          email: 'guest@stockly.io',
          balance: data.balance,
          totalProfit: (data.unrealizedPnl || 0) + (data.realizedPnl || 0),
          rank: 0,
        });
        setHoldings(data.holdings.map(h => ({
          symbol: h.symbol,
          qty: h.qty,
          avgPrice: h.avgPrice,
        })));
      }
    } catch (e) {
      console.error('Failed to refresh portfolio:', e);
    }
  }, [user]);

  const loginAsGuest = () => {
    localStorage.setItem('stockly_demo', 'true');
    setIsGuest(true);
    setUser({
      uid: 'demo-user-shashwat',
      displayName: 'Guest Trader',
      email: 'guest@stockly.io',
      getIdToken: async () => 'demo-token'
    } as any);
  };

  const logout = async () => {
    localStorage.removeItem('stockly_demo');
    setIsGuest(false);
    await auth.signOut();
    setUser(null);
  };

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubHoldings: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      if (isGuest) return;

      if (unsubProfile) unsubProfile();
      if (unsubHoldings) unsubHoldings();

      setUser(u);
      if (u) {
        try {
          await ensureUserProfile();

          unsubProfile = onSnapshot(doc(db, 'users', u.uid), (snap) => {
            if (snap.exists()) setProfile(snap.data() as UserProfile);
          }, (err) => console.error("Profile listener err:", err));

          unsubHoldings = onSnapshot(collection(db, 'users', u.uid, 'holdings'), (snap) => {
            const items = snap.docs.map(d => d.data() as Holding);
            setHoldings(items);
          }, (err) => console.error("Holdings listener err:", err));
        } catch (err) {
          console.error("Auth init error:", err);
        }
      } else {
        setProfile(null);
        setHoldings([]);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
      if (unsubHoldings) unsubHoldings();
    };
  }, [isGuest]);

  useEffect(() => {
    if (isGuest && !guestInitDone.current) {
      guestInitDone.current = true;
      loginAsGuest();
    }
  }, [isGuest]);

  useEffect(() => {
    if (user !== undefined && !isGuest) {
      setTimeout(() => setLoading(false), 500);
    }
    if (isGuest && user) {
      refreshFromPortfolio().finally(() => setLoading(false));
    }
  }, [user, isGuest, refreshFromPortfolio]);

  useEffect(() => {
    const handler = () => refreshFromPortfolio();
    window.addEventListener('tradeExecuted', handler);
    return () => window.removeEventListener('tradeExecuted', handler);
  }, [refreshFromPortfolio]);

  return (
    <AuthContext.Provider value={{ user, profile, holdings, loading, loginAsGuest, logout, refreshProfile: refreshFromPortfolio }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
