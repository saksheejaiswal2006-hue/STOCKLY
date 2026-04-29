import { apiClient, WatchlistItem } from './apiClient';
import { db, auth } from './firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

// ============================================================================
// Watchlist Service
// ============================================================================

/**
 * Fetch user's watchlist from backend API
 */
export const getWatchlist = async (): Promise<WatchlistItem[]> => {
  const response = await apiClient.getWatchlist();
  if (response.error) {
    throw new Error(response.error);
  }
  return response.data || [];
};

/**
 * Add a symbol to user's watchlist
 */
export const addToWatchlist = async (symbol: string): Promise<void> => {
  const response = await apiClient.addToWatchlist(symbol);
  if (response.error) {
    throw new Error(response.error);
  }
};

/**
 * Remove a symbol from user's watchlist
 */
export const removeFromWatchlist = async (symbol: string): Promise<void> => {
  const response = await apiClient.removeFromWatchlist(symbol);
  if (response.error) {
    throw new Error(response.error);
  }
};

/**
 * Subscribe to real-time watchlist updates from Firestore
 * @param userId - User ID to subscribe to
 * @param callback - Callback function to receive watchlist updates
 * @returns Unsubscribe function
 */
export const subscribeToWatchlist = (
  userId: string,
  callback: (items: WatchlistItem[]) => void
): (() => void) => {
  // Demo mode bypass
  if (userId === 'demo-user-shashwat') {
    const mockItems: WatchlistItem[] = [
      { symbol: 'RELIANCE', addedAt: new Date() },
      { symbol: 'INFY', addedAt: new Date() },
      { symbol: 'TCS', addedAt: new Date() },
      { symbol: 'HDFC', addedAt: new Date() },
    ];
    callback(mockItems);
    return () => {}; // No-op unsubscribe
  }

  const watchlistRef = collection(db, 'watchlists', userId, 'items');
  const q = query(watchlistRef, orderBy('addedAt', 'desc'));

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        symbol: doc.id,
        addedAt: doc.data().addedAt,
      })) as WatchlistItem[];
      callback(items);
    },
    (error) => {
      console.error('Error subscribing to watchlist:', error);
      // Call callback with empty array on error
      callback([]);
    }
  );

  return unsubscribe;
};

/**
 * Get current user ID from Firebase Auth or Demo Bypass
 */
export const getCurrentUserId = (): string | null => {
  // Check for demo token in local storage or use hardcoded if we are in demo mode
  if (localStorage.getItem('auth_token') === 'demo-token') {
    return 'demo-user-shashwat';
  }
  return auth.currentUser?.uid || null;
};
