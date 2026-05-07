# Quick Start Guide
**Stockly Trading Platform**

---

## ✅ Dependencies Installed

All dependencies have been successfully installed:
- ✅ Frontend: 414 packages
- ✅ Backend: 281 packages

---

## 🚀 Getting Started

### 1. Configure Environment Variables

#### Frontend (.env)
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL="http://localhost:4000"
VITE_WS_URL="ws://localhost:4000/ws/market"
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

#### Backend (server/.env)
```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
```env
PORT=4000
ALLOWED_ORIGINS="http://localhost:3000,http://localhost:5173"
GEMINI_API_KEY="your_gemini_api_key"
OPENROUTER_API_KEY="your_openrouter_api_key"
GOOGLE_APPLICATION_CREDENTIALS="./serviceAccountKey.json"
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create/select your project
3. Generate service account key:
   - Project Settings → Service Accounts
   - Generate New Private Key
4. Save as `server/serviceAccountKey.json`

### 3. Start Development Servers

#### Terminal 1 - Backend Server
```bash
cd server
npm run dev
```
Server will start on http://localhost:4000

#### Terminal 2 - Frontend Dev Server
```bash
npm run dev
```
Frontend will start on http://localhost:3000

---

## 📡 API Endpoints Reference

### Public Endpoints
```
GET  /health                    - Health check
GET  /market/prices             - Get all stock prices
GET  /market/price/:symbol      - Get single stock price
GET  /leaderboard?limit=50      - Get top traders
GET  /ipo                       - Get all IPOs
```

### Authenticated Endpoints
```
POST   /trade/buy               - Buy stocks
POST   /trade/sell              - Sell stocks
GET    /portfolio               - Get portfolio
GET    /watchlist               - Get watchlist
POST   /watchlist               - Add to watchlist
DELETE /watchlist/:symbol       - Remove from watchlist
GET    /alerts                  - Get price alerts
POST   /alerts                  - Create price alert
DELETE /alerts/:alertId         - Delete price alert
POST   /ai/predict              - Get AI prediction
POST   /ipo/apply               - Apply for IPO
```

### WebSocket
```
ws://localhost:4000/ws/market   - Real-time price updates
```

---

## 🧪 Testing Endpoints

### Using curl

#### Get Market Prices
```bash
curl http://localhost:4000/market/prices
```

#### Get Single Price
```bash
curl http://localhost:4000/market/price/AAPL
```

#### Buy Stock (requires auth token)
```bash
curl -X POST http://localhost:4000/trade/buy \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  -d '{"symbol":"AAPL","qty":10}'
```

### Demo Mode

The app supports demo mode for testing without authentication:
- Set `localStorage.setItem('stockly_demo', 'true')` in browser console
- Uses `demo-user-shashwat` as user ID
- Mock data for all operations

---

## 🔧 Available Scripts

### Frontend
```bash
npm run dev      # Start dev server (port 3000)
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Type check with TypeScript
npm run clean    # Remove dist folder
```

### Backend
```bash
npm run dev      # Start with auto-reload
npm start        # Start production server
```

---

## 📊 Project Structure

```
.
├── src/                          # Frontend source
│   ├── components/              # React components
│   ├── services/                # API clients & services
│   │   ├── apiClient.ts        # REST API client
│   │   ├── wsClient.ts         # WebSocket client
│   │   ├── firebase.ts         # Firebase config
│   │   └── ...
│   └── types.ts                # TypeScript types
│
├── server/                      # Backend source
│   ├── routes/                 # API routes
│   │   ├── trade.js           # Trade endpoints
│   │   ├── market.js          # Market + WebSocket
│   │   ├── portfolio.js       # Portfolio endpoints
│   │   ├── watchlist.js       # Watchlist endpoints
│   │   ├── alerts.js          # Price alerts
│   │   ├── ai.js              # AI predictions
│   │   ├── ipo.js             # IPO endpoints
│   │   └── leaderboard.js     # Leaderboard
│   ├── lib/                   # Utilities
│   │   ├── firebase.js        # Firebase Admin
│   │   ├── prices.js          # Price engine
│   │   ├── users.js           # User management
│   │   └── notifications.js   # Notifications
│   ├── middleware/
│   │   └── auth.js            # Auth middleware
│   └── server.js              # Express server
│
├── ENDPOINT_ANALYSIS.md        # Full endpoint audit
├── SECURITY_AUDIT.md           # Security report
└── QUICK_START.md              # This file
```

---

## 🔐 Security Features

✅ **Authentication:** Firebase ID tokens  
✅ **Rate Limiting:** 
- General: 100 req/15min
- Trades: 50 req/15min  
- AI: 10 req/1min

✅ **CORS:** Environment-based origins  
✅ **Input Validation:** Symbol format, price validation  
✅ **Transaction Safety:** Firestore transactions for trades  
✅ **Authorization:** Ownership verification on deletes

---

## 🌐 WebSocket Usage

### Frontend Example
```typescript
import { wsClient } from './services/wsClient';

// Subscribe to price updates
const unsubscribe = wsClient.subscribe((update) => {
  if (update.type === 'snapshot') {
    console.log('Initial prices:', update.data);
  } else if (update.type === 'tick') {
    console.log('Price update:', update.data);
  }
});

// Unsubscribe when done
unsubscribe();
```

### Features
- Auto-connect on first subscriber
- Auto-disconnect when no subscribers
- Exponential backoff reconnection
- Max 5 reconnection attempts
- Updates every 2 seconds

---

## 📝 Common Issues

### Issue: "Firebase not initialized"
**Solution:** Ensure `GOOGLE_APPLICATION_CREDENTIALS` points to valid service account key

### Issue: "CORS error"
**Solution:** Add your frontend URL to `ALLOWED_ORIGINS` in `server/.env`

### Issue: "WebSocket connection failed"
**Solution:** Ensure backend server is running and `VITE_WS_URL` is correct

### Issue: "AI prediction fails"
**Solution:** Set `OPENROUTER_API_KEY` in `server/.env`

---

## 🎯 Next Steps

1. ✅ Dependencies installed
2. ⏳ Configure environment variables
3. ⏳ Set up Firebase
4. ⏳ Start servers
5. ⏳ Test endpoints
6. ⏳ Deploy to production

---

## 📚 Additional Resources

- [Full Endpoint Analysis](./ENDPOINT_ANALYSIS.md)
- [Security Audit Report](./SECURITY_AUDIT.md)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Vite Documentation](https://vitejs.dev/)
- [Express Documentation](https://expressjs.com/)

---

**Ready to trade! 🚀**
