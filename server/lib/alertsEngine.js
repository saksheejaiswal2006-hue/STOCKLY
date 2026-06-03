import { getDb } from './firebase.js';
import { createPriceAlertNotification } from './notifications.js';

let isChecking = false;

/**
 * Check all active price alerts against current prices
 * @param {Record<string, number>} prices - Current live prices
 */
export async function checkAlerts(prices) {
  if (isChecking) return;
  isChecking = true;

  try {
    const db = getDb();
    
    // Fetch only non-triggered alerts
    const alertsSnapshot = await db.collection('priceAlerts')
      .where('triggered', '==', false)
      .get();

    if (alertsSnapshot.empty) {
      isChecking = false;
      return;
    }

    const triggeredAlerts = [];

    for (const doc of alertsSnapshot.docs) {
      const alert = doc.data();
      const currentPrice = prices[alert.symbol];

      if (!currentPrice) continue;

      let isTriggered = false;
      if (alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice) {
        isTriggered = true;
      } else if (alert.condition === 'BELOW' && currentPrice <= alert.targetPrice) {
        isTriggered = true;
      }

      if (isTriggered) {
        triggeredAlerts.push({ id: doc.id, ...alert, currentPrice });
      }
    }

    // Process triggered alerts
    for (const alert of triggeredAlerts) {
      console.log(`Triggering alert for user ${alert.userId}: ${alert.symbol} at ${alert.currentPrice}`);
      
      // Update Firestore
      await db.doc(`priceAlerts/${alert.id}`).update({ 
        triggered: true, 
        triggeredAt: new Date() 
      });

      // Send Notification
      await createPriceAlertNotification(
        alert.userId,
        alert.symbol,
        alert.targetPrice,
        alert.condition,
        alert.currentPrice,
        alert.id
      );
    }
  } catch (error) {
    console.error('Error in alertsEngine:', error);
  } finally {
    isChecking = false;
  }
}
