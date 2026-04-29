import { apiClient, PriceAlert, CreatePriceAlertRequest } from './apiClient';
import { db } from './firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';

/**
 * Get all price alerts for the current user
 */
export const getPriceAlerts = async (): Promise<PriceAlert[]> => {
  const response = await apiClient.getPriceAlerts();
  if (response.error) {
    throw new Error(response.error);
  }
  return response.data || [];
};

/**
 * Create a new price alert
 */
export const createPriceAlert = async (
  alert: CreatePriceAlertRequest
): Promise<PriceAlert> => {
  const response = await apiClient.createPriceAlert(alert);
  if (response.error) {
    throw new Error(response.error);
  }
  if (!response.data) {
    throw new Error('Failed to create price alert');
  }
  return response.data;
};

/**
 * Delete a price alert
 */
export const deletePriceAlert = async (alertId: string): Promise<void> => {
  const response = await apiClient.deletePriceAlert(alertId);
  if (response.error) {
    throw new Error(response.error);
  }
};

/**
 * Subscribe to real-time price alert updates via Firestore
 * Returns an unsubscribe function
 */
export const subscribeToPriceAlerts = (
  userId: string,
  callback: (alerts: PriceAlert[]) => void
): (() => void) => {
  // Demo mode bypass
  if (userId === 'demo-user-shashwat') {
    const mockAlerts: PriceAlert[] = [
      { id: 'a1', userId: 'demo-user-shashwat', symbol: 'RELIANCE', targetPrice: 3000, condition: 'ABOVE', triggered: true, createdAt: new Date() },
      { id: 'a2', userId: 'demo-user-shashwat', symbol: 'TCS', targetPrice: 3300, condition: 'BELOW', triggered: false, createdAt: new Date() },
    ];
    callback(mockAlerts);
    return () => {}; // No-op unsubscribe
  }

  const q = query(
    collection(db, 'priceAlerts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const alerts = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as PriceAlert[];
      callback(alerts);
    },
    (error) => {
      console.error('Error subscribing to price alerts:', error);
    }
  );

  return unsubscribe;
};
