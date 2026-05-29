import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile, ensureUserProfile, Holding } from './tradeService';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  holdings: Holding[];
  loading: boolean;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  holdings: [],
  loading: true,
  loginAsGuest: () => {},
  logout: async () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(localStorage.getItem('stockly_demo') === 'true');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);

  const loginAsGuest = () => {
    localStorage.setItem('stockly_demo', 'true');
    setIsGuest(true);
    // Force a mock user object that matches the User interface partially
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

    // Handle initial guest state
    if (isGuest && !user) {
      loginAsGuest();
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      if (isGuest) return; // Ignore firebase auth changes if in guest mode

      // Clean up previous listeners if they exist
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
    if (user !== undefined) {
      // Small timeout to ensure profile snapshot is processed if login just happened
      setTimeout(() => setLoading(false), 500);
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, profile, holdings, loading, loginAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
