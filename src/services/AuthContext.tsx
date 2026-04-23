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
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  holdings: [],
  loading: true
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubHoldings: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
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
  }, []);

  useEffect(() => {
    if (user !== undefined) {
      // Small timeout to ensure profile snapshot is processed if login just happened
      setTimeout(() => setLoading(false), 500);
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, profile, holdings, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
