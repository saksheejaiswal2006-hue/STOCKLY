# 🔥 Firebase Setup Guide

Complete guide to setting up Firebase for the Stockly trading platform.

---

## 📋 Prerequisites

- Google account
- Firebase project (or create a new one)

---

## 🚀 Step-by-Step Setup

### 1. Create/Access Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add Project** (or select existing project)
3. Enter project name: `stockly-trading` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click **Create Project**

---

### 2. Enable Firestore Database

1. In Firebase Console, click **Firestore Database** in left sidebar
2. Click **Create Database**
3. Select **Start in production mode** (we have custom rules)
4. Choose a location (e.g., `us-central1`)
5. Click **Enable**

---

### 3. Set Up Firestore Security Rules

1. In Firestore Database, go to **Rules** tab
2. Copy the rules from `firestore.rules` in this project
3. Click **Publish**

**Quick Rules Summary:**
```javascript
// Users can read/write their own data
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
}

// Holdings are user-specific
match /users/{userId}/holdings/{holdingId} {
  allow read, write: if request.auth.uid == userId;
}

// Watchlists are user-specific
match /watchlists/{userId}/items/{symbol} {
  allow read, write: if request.auth.uid == userId;
}

// Price alerts are user-specific
match /priceAlerts/{alertId} {
  allow read, write: if request.auth.uid == resource.data.userId;
}

// Public read access
match /ipos/{ipoId} {
  allow read: if true;
}

match /leaderboard/{entry} {
  allow read: if true;
}
```

---

### 4. Enable Authentication

1. Click **Authentication** in left sidebar
2. Click **Get Started**
3. Enable sign-in methods:
   - ✅ **Email/Password** - Click and enable
   - ✅ **Google** - Click, enable, and configure
   - ✅ **Anonymous** (optional for demo mode)

---

### 5. Get Service Account Key (Backend)

1. Click the gear icon ⚙️ → **Project Settings**
2. Go to **Service Accounts** tab
3. Click **Generate New Private Key**
4. Click **Generate Key** in the dialog
5. Save the downloaded JSON file as `server/serviceAccountKey.json`

**⚠️ IMPORTANT:** Never commit this file to git!

---

### 6. Get Web App Config (Frontend)

1. In Project Settings, scroll to **Your apps**
2. Click the **Web** icon (`</>`)
3. Register app with nickname: `stockly-web`
4. Copy the `firebaseConfig` object

5. Update `src/services/firebase.ts` with your config:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

---

### 7. Initialize Firestore Collections

The app will auto-create collections, but you can pre-populate data:

#### Create Sample IPOs
1. Go to Firestore Database
2. Click **Start Collection**
3. Collection ID: `ipos`
4. Add documents:

```json
{
  "name": "TechCorp IPO",
  "symbol": "TECH",
  "band": "₹500-550",
  "lot": 25,
  "minInvest": 12500,
  "sub": "2.5x",
  "status": "OPEN",
  "closes": "2026-05-15",
  "day": 2,
  "estSize": "₹500 Cr"
}
```

#### Create Initial User (Optional)
Collection: `users`
```json
{
  "uid": "user-id-from-auth",
  "name": "Test User",
  "email": "test@example.com",
  "createdAt": "2026-05-07T00:00:00Z"
}
```

Collection: `wallets`
```json
{
  "uid": "user-id-from-auth",
  "balance": 100000
}
```

---

## 🔐 Security Best Practices

### 1. Service Account Key
- ✅ Store in `server/serviceAccountKey.json`
- ✅ Add to `.gitignore` (already done)
- ❌ Never commit to version control
- ❌ Never share publicly
- ❌ Never hardcode in source code

### 2. API Keys
- ✅ Store in `.env` files
- ✅ Use environment variables
- ❌ Never commit `.env` files
- ❌ Never expose in client-side code

### 3. Firestore Rules
- ✅ Always validate `request.auth.uid`
- ✅ Use field-level validation
- ✅ Test rules before deploying
- ❌ Never use `allow read, write: if true` for user data

---

## 🧪 Test Firebase Connection

### Backend Test
```bash
cd server
node -e "
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
console.log('✅ Firebase Admin initialized successfully!');
admin.firestore().collection('users').limit(1).get()
  .then(() => console.log('✅ Firestore connection successful!'))
  .catch(err => console.error('❌ Firestore error:', err));
"
```

### Frontend Test
Open browser console on http://localhost:3000:
```javascript
import { auth, db } from './src/services/firebase';
console.log('Auth:', auth);
console.log('Firestore:', db);
```

---

## 📊 Firestore Collections Structure

```
firestore
├── users/{userId}
│   ├── uid: string
│   ├── name: string
│   ├── email: string
│   └── holdings/{symbol}
│       ├── symbol: string
│       ├── qty: number
│       └── avgPrice: number
│
├── wallets/{userId}
│   ├── uid: string
│   └── balance: number
│
├── transactions/{transactionId}
│   ├── userId: string
│   ├── symbol: string
│   ├── type: 'BUY' | 'SELL'
│   ├── qty: number
│   ├── price: number
│   ├── cost: number
│   └── timestamp: timestamp
│
├── watchlists/{userId}/items/{symbol}
│   ├── symbol: string
│   └── addedAt: timestamp
│
├── priceAlerts/{alertId}
│   ├── userId: string
│   ├── symbol: string
│   ├── targetPrice: number
│   ├── condition: 'ABOVE' | 'BELOW'
│   ├── triggered: boolean
│   └── createdAt: timestamp
│
├── notifications/{notificationId}
│   ├── userId: string
│   ├── title: string
│   ├── message: string
│   ├── type: 'ORDER' | 'IPO' | 'PRICE_ALERT' | 'SYSTEM'
│   ├── read: boolean
│   ├── timestamp: timestamp
│   └── metadata: object
│
├── ipos/{ipoId}
│   ├── name: string
│   ├── symbol: string
│   ├── band: string
│   ├── lot: number
│   ├── minInvest: number
│   ├── sub: string
│   ├── status: 'OPEN' | 'UPCOMING'
│   ├── closes: string
│   └── estSize: string
│
└── ipoApplications/{applicationId}
    ├── userId: string
    ├── ipoId: string
    ├── lots: number
    ├── amount: number
    ├── status: 'PENDING' | 'APPROVED' | 'REJECTED'
    └── appliedAt: timestamp
```

---

## 🔧 Firestore Indexes

Some queries require composite indexes. Firebase will prompt you to create them when needed.

**Common indexes needed:**
1. `priceAlerts`: `userId` (Ascending) + `createdAt` (Descending)
2. `transactions`: `userId` (Ascending) + `timestamp` (Descending)
3. `notifications`: `userId` (Ascending) + `timestamp` (Descending)

Firebase Console will provide direct links to create these when you first run the queries.

---

## 🎯 Verification Checklist

- [ ] Firebase project created
- [ ] Firestore Database enabled
- [ ] Security rules deployed
- [ ] Authentication enabled (Email/Password, Google)
- [ ] Service account key downloaded → `server/serviceAccountKey.json`
- [ ] Web app config copied to `src/services/firebase.ts`
- [ ] Backend connection tested
- [ ] Frontend connection tested
- [ ] Sample data created (optional)

---

## 🆘 Troubleshooting

### "Permission denied" errors
**Solution:** Check Firestore security rules match the patterns in `firestore.rules`

### "Firebase app not initialized"
**Solution:** Verify `serviceAccountKey.json` exists and is valid JSON

### "Auth domain not authorized"
**Solution:** Add your domain to authorized domains in Firebase Console → Authentication → Settings

### "Quota exceeded"
**Solution:** Check Firebase Console → Usage tab for limits

---

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

---

**Firebase setup complete! 🎉**
