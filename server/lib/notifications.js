import { getDb } from './firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * Create a notification for a user
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {'ORDER' | 'IPO' | 'PRICE_ALERT' | 'SYSTEM'} type - Notification type
 * @param {object} metadata - Optional metadata (symbol, orderId, alertId, etc.)
 * @returns {Promise<string>} - Notification ID
 */
export async function createNotification(userId, title, message, type, metadata = {}) {
  const db = getDb();
  const notificationRef = db.collection('notifications').doc();

  const notificationData = {
    userId,
    title,
    message,
    type,
    timestamp: FieldValue.serverTimestamp(),
    read: false,
    metadata,
  };

  await notificationRef.set(notificationData);

  console.log(`Notification created for user ${userId}: ${title}`);
  return notificationRef.id;
}

/**
 * Create a trade notification
 * @param {string} userId - User ID
 * @param {'BUY' | 'SELL'} side - Trade side
 * @param {string} symbol - Stock symbol
 * @param {number} qty - Quantity
 * @param {number} price - Price per share
 * @param {string} orderId - Order ID
 */
export async function createTradeNotification(userId, side, symbol, qty, price, orderId) {
  const title = `${side} ${symbol}`;
  const message = `Executed ${qty} shares of ${symbol} at ₹${price.toFixed(2)}`;
  
  return createNotification(userId, title, message, 'ORDER', {
    symbol,
    orderId,
    side,
    qty,
    price,
  });
}

/**
 * Create a price alert notification
 * @param {string} userId - User ID
 * @param {string} symbol - Stock symbol
 * @param {number} targetPrice - Target price
 * @param {'ABOVE' | 'BELOW'} condition - Alert condition
 * @param {number} currentPrice - Current price
 * @param {string} alertId - Alert ID
 */
export async function createPriceAlertNotification(
  userId,
  symbol,
  targetPrice,
  condition,
  currentPrice,
  alertId
) {
  const title = `Price Alert: ${symbol}`;
  const message = `${symbol} has crossed ₹${targetPrice} (${condition}). Current price: ₹${currentPrice.toFixed(2)}`;
  
  return createNotification(userId, title, message, 'PRICE_ALERT', {
    symbol,
    alertId,
    targetPrice,
    condition,
    currentPrice,
  });
}

/**
 * Create an IPO application notification
 * @param {string} userId - User ID
 * @param {string} ipoName - IPO name
 * @param {number} lots - Number of lots
 * @param {number} amount - Total amount
 * @param {string} applicationId - Application ID
 */
export async function createIPONotification(userId, ipoName, lots, amount, applicationId) {
  const title = `IPO Application: ${ipoName}`;
  const message = `Successfully applied for ${lots} lot(s) of ${ipoName}. Amount: ₹${amount.toLocaleString('en-IN')}`;
  
  return createNotification(userId, title, message, 'IPO', {
    ipoName,
    applicationId,
    lots,
    amount,
  });
}
