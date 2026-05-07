# Repository Analysis: DevodG/St

**Source:** https://github.com/DevodG/St  
**Analysis Date:** May 7, 2026

---

## 📊 Repository Structure

```
St/
├── backend/              # New TypeScript backend with Socket.IO
├── ml-service/           # Python ML service with FastAPI
├── mobile/               # React Native mobile app
├── docker-compose.yml    # Docker orchestration
└── .env.example          # Environment template
```

---

## 🎯 Key Features to Merge

### 1. ✅ ML Service (Python/FastAPI)
**Location:** `ml-service/`

**Features:**
- LSTM model for price prediction
- Prophet model for forecasting
- Sentiment analysis
- Feature engineering (RSI, MACD, Bollinger Bands)
- Redis caching
- Ensemble predictions

**Endpoints:**
- `GET /health` - Health check
- `GET /quote/{symbol}` - Get stock quote
- `GET /predict/{symbol}?horizon=7d` - ML prediction
- `GET /sentiment/{symbol}` - Sentiment analysis

**Tech Stack:**
- FastAPI
- Redis for caching
- pandas, yfinance
- scikit-learn
- Prophet, LSTM models

---

### 2. ✅ Socket.IO WebSocket Implementation
**Location:** `backend/src/websocket/priceSocket.ts`

**Features:**
- Real-time price updates via Socket.IO
- JWT authentication for WebSocket
- Subscribe/unsubscribe to specific tickers
- Redis pub/sub for broadcasting
- Room-based subscriptions

**Events:**
- `subscribe_ticker` - Subscribe to symbol updates
- `unsubscribe_ticker` - Unsubscribe from symbol
- `price_update` - Receive price updates

---

### 3. ✅ Background Jobs
**Location:** `backend/src/jobs/`

**Jobs:**
- `priceFetcherJob` - Fetch prices periodically
- `leaderboardJob` - Update leaderboard
- `snapshotJob` - Take portfolio snapshots

---

### 4. ✅ PostgreSQL + Drizzle ORM
**Features:**
- Type-safe database queries
- Migrations
- Better performance than Firestore for relational data

---

### 5. ✅ Redis Integration
**Features:**
- Caching layer
- Pub/sub for WebSocket
- Session management
- Rate limiting

---

### 6. ✅ Additional Routes
**New endpoints:**
- `/achievements` - User achievements
- `/journals` - Trading journals
- `/education` - Educational content
- `/chat` - Chat functionality
- `/ml` - ML predictions

---

## 🔄 What to Merge

### Priority 1: ML Service (High Value)
- ✅ Complete ML service with LSTM + Prophet
- ✅ Sentiment analysis
- ✅ Feature engineering
- ✅ Redis caching

### Priority 2: Socket.IO WebSocket (Better than current WS)
- ✅ Socket.IO (more features than raw WebSocket)
- ✅ JWT authentication
- ✅ Room-based subscriptions
- ✅ Redis pub/sub

### Priority 3: Background Jobs
- ✅ Price fetcher job
- ✅ Leaderboard updater
- ✅ Snapshot job

### Priority 4: Additional Features
- ✅ Achievements system
- ✅ Trading journals
- ✅ Education content

---

## ⚠️ What NOT to Merge

### ❌ PostgreSQL Migration
**Reason:** Current Firebase setup is working well
**Decision:** Keep Firebase, don't migrate to PostgreSQL

### ❌ Complete Backend Rewrite
**Reason:** Current Express backend is stable
**Decision:** Add features incrementally, don't replace

### ❌ Mobile App
**Reason:** Out of scope for current project
**Decision:** Skip mobile folder

---

## 🎯 Merge Strategy

### Phase 1: ML Service Integration
1. Add `ml-service/` folder to project
2. Update `docker-compose.yml` to include ML service
3. Add ML service endpoints to current backend
4. Update environment variables

### Phase 2: Socket.IO Upgrade
1. Replace raw WebSocket with Socket.IO
2. Add JWT authentication to WebSocket
3. Implement room-based subscriptions
4. Add Redis pub/sub

### Phase 3: Background Jobs
1. Add Bull queue for job management
2. Implement price fetcher job
3. Implement leaderboard updater
4. Implement snapshot job

### Phase 4: Additional Features
1. Add achievements system
2. Add trading journals
3. Add education content

---

## 📦 New Dependencies

### Backend
```json
{
  "socket.io": "^4.7.2",
  "bull": "^4.12.0",
  "ioredis": "^5.3.2",
  "axios": "^1.6.2"
}
```

### ML Service
```
fastapi
uvicorn
redis
pandas
yfinance
scikit-learn
prophet
torch
```

---

## 🔧 Configuration Changes

### New Environment Variables
```env
# ML Service
ML_SERVICE_URL=http://localhost:8000
NEWS_API_KEY=your_news_api_key

# Redis
REDIS_URL=redis://localhost:6379

# Optional: PostgreSQL (if migrating later)
DATABASE_URL=postgresql://user:pass@localhost:5432/stockly
```

---

## 🚀 Implementation Plan

### Step 1: Add ML Service (30 min)
- Copy `ml-service/` folder
- Add to docker-compose
- Test ML endpoints

### Step 2: Upgrade WebSocket (20 min)
- Install Socket.IO
- Replace WebSocket implementation
- Add authentication
- Test real-time updates

### Step 3: Add Background Jobs (15 min)
- Install Bull
- Add job processors
- Configure Redis queue

### Step 4: Add New Features (20 min)
- Add achievements routes
- Add journals routes
- Add education routes

**Total Time:** ~90 minutes

---

## ✅ Benefits

1. **ML Predictions:** Advanced LSTM + Prophet models
2. **Better WebSocket:** Socket.IO with authentication
3. **Caching:** Redis for performance
4. **Background Jobs:** Automated tasks
5. **New Features:** Achievements, journals, education
6. **Scalability:** Redis + job queues

---

## 🎯 Success Criteria

- ✅ ML service running and responding
- ✅ Socket.IO WebSocket working
- ✅ Real-time price updates via Socket.IO
- ✅ Background jobs running
- ✅ All existing features still working
- ✅ No frontend changes required
- ✅ All tests passing

---

**Ready to merge!** 🚀
