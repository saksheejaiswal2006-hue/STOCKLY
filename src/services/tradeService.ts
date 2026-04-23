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
  shares: number;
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
      balance: 100000,
      totalProfit: 0,
      rank: 0,
    };
    await setDoc(userRef, profile);
    return profile;
  }
  return userSnap.data() as UserProfile;
};

export const placeOrder = async (
  order: {
    symbol: string, 
    price: number, 
    shares: number, 
    type: 'BUY' | 'SELL'
  }
) => {
  const { symbol, price, shares, type } = order;
  const user = auth.currentUser;
  if (!user) throw new Error('Unauthorized');

  const userRef = doc(db, 'users', user.uid);
  const holdingRef = doc(db, 'users', user.uid, 'holdings', symbol);
  
  await runTransaction(db, async (transaction) => {
    const userDoc = await transaction.get(userRef);
    if (!userDoc.exists()) throw new Error('User not found');
    
    const userData = userDoc.data() as UserProfile;
    const totalCost = price * shares;

    if (type === 'BUY') {
      if (userData.balance < totalCost) throw new Error('Insufficient balance');
      
      const holdingDoc = await transaction.get(holdingRef);
      let newShares = shares;
      let newAvgPrice = price;

      if (holdingDoc.exists()) {
        const hData = holdingDoc.data() as Holding;
        newShares = hData.shares + shares;
        newAvgPrice = (hData.avgPrice * hData.shares + price * shares) / newShares;
      }

      transaction.update(userRef, { balance: userData.balance - totalCost });
      transaction.set(holdingRef, {
        symbol,
        shares: newShares,
        avgPrice: newAvgPrice,
        userId: user.uid // Redundant but consistent with rules
      });
    } else {
      const holdingDoc = await transaction.get(holdingRef);
      if (!holdingDoc.exists() || (holdingDoc.data() as Holding).shares < shares) {
        throw new Error('Insufficient shares');
      }
      
      const hData = holdingDoc.data() as Holding;
      const newShares = hData.shares - shares;

      transaction.update(userRef, { balance: userData.balance + totalCost });
      if (newShares === 0) {
        transaction.delete(holdingRef);
      } else {
        transaction.update(holdingRef, { shares: newShares });
      }
    }

    // Add transaction log
    const txRef = doc(collection(db, 'transactions'));
    transaction.set(txRef, {
      userId: user.uid,
      symbol,
      type,
      shares,
      price,
      timestamp: serverTimestamp()
    });
  });
};
