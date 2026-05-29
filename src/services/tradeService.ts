import { 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  runTransaction, 
  serverTimestamp,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { DEFAULT_BALANCE } from '../constants';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  balance: number;
  totalProfit: number;
  rank: number;
}

export interface Holding {
  symbol: string;
  qty: number;
  avgPrice: number;
}

export const ensureUserProfile = async () => {
  const user = auth.currentUser;
  if (!user) return null;

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const profile: UserProfile = {
      uid: user.uid,
      displayName: user.displayName || 'Trader',
      email: user.email || '',
      balance: DEFAULT_BALANCE,
      totalProfit: 0,
      rank: 0,
    };
    await setDoc(userRef, profile);
    return profile;
  }
  return userSnap.data() as UserProfile;
};
