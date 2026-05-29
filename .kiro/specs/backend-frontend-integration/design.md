# Backend-Frontend Integration Design

## Overview

This design document outlines the architecture for integrating the Stockly frontend with the backend API server. The integration establishes a robust client-server architecture with real-time price updates via WebSocket, RESTful API endpoints for trading operations, and comprehensive state management through React Context.

The system transforms the current mock-data frontend into a fully functional trading platform with live market data, persistent user portfolios, real-time notifications, and AI-powered predictions. The architecture prioritizes type safety, error handling, and seamless user experience with optimistic updates and graceful degradation.

### Key Integration Points

1. **API Client Layer**: Type-safe HTTP client for all REST endpoints
2. **WebSocket Client**: Real-time price streaming with automatic reconnection
3. **Price Context**: Centralized state management for market data
4. **Trade Service**: Backend-integrated trading operations
5. **Notification System**: Real-time alerts and price notifications
6. **AI Integration**: Gemini-powered stock predictions
7. **Watchlist & Alerts**: User-specific market monitoring

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI[UI Components]
        PC[PriceContext]
        AC[AuthContext]
        API[API Client]
        WS[WebSocket Client]
    end
    
    subgraph Backend["Backend (Express)"]
        REST[REST API]
        WSS[WebSocket Server]
        RL[Rate Limiter]
        AUTH[Auth Middleware]
    end
    
    subgraph External["External Services"]
        FB[Firebase Auth]
        FS[Firestore]
        GEMINI[Gemini AI]
    end
    
    UI --> PC
    UI --> AC
    UI --> API
    PC --> WS
    API --> REST
    WS --> WSS
    REST --> AUTH
    REST --> RL
    AUTH --> FB
    REST --> FS
    REST --> GEMINI
    AC --> FB
    
    style Frontend fill:#e1f5ff
    style Backend fill:#fff4e1
    style External fill:#f0f0f0
```

### Data Flow Architecture

#### Price Update Flow

```mermaid
sequenceDiagram
    participant UI as UI Components
    participant PC as PriceContext
    participant WS as WebSocket Client
    participant WSS as WebSocket Server
    participant PS as Price Service
    
    UI->>PC: Subscribe to prices
    PC->>WS: Connect to ws://server/ws/market
    WS->>WSS: WebSocket handshake
    WSS->>WS: Send snapshot (all prices)
    WS->>PC: Update prices state
    PC->>UI: Render with initial prices
    
    loop Every 2 seconds
        PS->>WSS: Tick prices (jitter)
        WSS->>WS: Broadcast price update
        WS->>PC: Update prices state
        PC->>UI: Re-render affected components
    end
```

#### Trade Execution Flow

```mermaid
sequenceDiagram
    participant UI as OrderSheet
    participant API as API Client
    participant REST as Trade Router
    participant AUTH as Auth Middleware
    participant DB as Firestore
    participant PS as Price Service
    
    UI->>API: POST /trade/buy {symbol, qty}
    API->>REST: HTTP Request + Auth Token
    REST->>AUTH: Verify Firebase token
    AUTH->>REST: uid + user data
    REST->>PS: Get current price
    PS->>REST: Current market price
    REST->>DB: Begin transaction
    DB->>DB: Check wallet balance
    DB->>DB: Update holdings
    DB->>DB: Create order record
    DB->>REST: Transaction complete
    REST->>API: {ok: true, ...details}
    API->>UI: Update UI + show success
    
    Note over UI: AuthContext listeners<br/>auto-update holdings
```

#### Notification Flow

```mermaid
sequenceDiagram
    participant BG as Background Job
    participant DB as Firestore
    participant UI as Frontend
    participant NS as NotificationScreen
    
    BG->>DB: Check price alerts
    DB->>BG: Alert triggered (price > target)
    BG->>DB: Create notification document
    
    UI->>DB: onSnapshot(notifications)
    DB->>UI: New notification event
    UI->>UI: Show toast/badge
    UI->>NS: Update notification list
    NS->>DB: Mark as read
```

## Components and Interfaces

### API Client (`src/services/apiClient.ts`)

Type-safe HTTP client for all backend endpoints.

```typescript
interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
}

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiClient {
  private baseURL: string;
  private timeout: number;
  
  constructor(config: ApiClientConfig);
  
  // Core methods
  private async request<T>(
    method: string,
    path: string,
    data?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>>;
  
  private async getAuthToken(): Promise<string | null>;
  
  // Market endpoints
  async getPrices(): Promise<ApiResponse<Record<string, number>>>;
  async getPrice(symbol: string): Promise<ApiResponse<{ symbol: string; price: number }>>;
  
  // Trade endpoints
  async buyStock(symbol: string, qty: number): Promise<ApiResponse<TradeResult>>;
  async sellStock(symbol: string, qty: number): Promise<ApiResponse<TradeResult>>;
  
  // Portfolio endpoints
  async getPortfolio(): Promise<ApiResponse<PortfolioData>>;
  
  // Watchlist endpoints
  async getWatchlist(): Promise<ApiResponse<WatchlistItem[]>>;
  async addToWatchlist(symbol: string): Promise<ApiResponse<void>>;
  async removeFromWatchlist(symbol: string): Promise<ApiResponse<void>>;
  
  // Price alert endpoints
  async getPriceAlerts(): Promise<ApiResponse<PriceAlert[]>>;
  async createPriceAlert(alert: CreatePriceAlertRequest): Promise<ApiResponse<PriceAlert>>;
  async deletePriceAlert(alertId: string): Promise<ApiResponse<void>>;
  
  // AI endpoints
  async getPrediction(symbol: string): Promise<ApiResponse<AIPrediction>>;
  
  // Leaderboard endpoints
  async getLeaderboard(limit?: number): Promise<ApiResponse<LeaderboardEntry[]>>;
  
  // IPO endpoints
  async getIPOs(): Promise<ApiResponse<IPO[]>>;
  async applyForIPO(ipoId: string, lots: number): Promise<ApiResponse<IPOApplication>>;
}

export const apiClient = new ApiClient({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000'
});
```

### WebSocket Client (`src/services/wsClient.ts`)

Real-time price streaming with automatic reconnection.

```typescript
interface WSClientConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

interface PriceUpdate {
  type: 'snapshot' | 'tick';
  data: Record<string, number>;
}

type PriceUpdateCallback = (update: PriceUpdate) => void;

class WSClient {
  private ws: WebSocket | null;
  private url: string;
  private reconnectInterval: number;
  private maxReconnectAttempts: number;
  private reconnectAttempts: number;
  private listeners: Set<PriceUpdateCallback>;
  private reconnectTimer: NodeJS.Timeout | null;
  
  constructor(config: WSClientConfig);
  
  connect(): void;
  disconnect(): void;
  subscribe(callback: PriceUpdateCallback): () => void;
  
  private handleOpen(): void;
  private handleMessage(event: MessageEvent): void;
  private handleClose(): void;
  private handleError(event: Event): void;
  private attemptReconnect(): void;
}

export const wsClient = new WSClient({
  url: import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws/market'
});
```

### Price Context (`src/services/PriceContext.tsx`)

Centralized state management for market data.

```typescript
interface PriceContextType {
  prices: Record<string, number>;
  connected: boolean;
  lastUpdate: Date | null;
  getPrice: (symbol: string) => number | null;
  getPriceChange: (symbol: string, basePrice: number) => {
    change: number;
    changePercent: number;
  };
}

const PriceContext = createContext<PriceContextType | null>(null);

export const PriceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  
  useEffect(() => {
    // Connect to WebSocket
    // Subscribe to price updates
    // Handle connection status
    // Cleanup on unmount
  }, []);
  
  const getPrice = useCallback((symbol: string) => {
    return prices[symbol.toUpperCase()] ?? null;
  }, [prices]);
  
  const getPriceChange = useCallback((symbol: string, basePrice: number) => {
    const currentPrice = getPrice(symbol);
    if (!currentPrice) return { change: 0, changePercent: 0 };
    
    const change = currentPrice - basePrice;
    const changePercent = (change / basePrice) * 100;
    return { change, changePercent };
  }, [getPrice]);
  
  return (
    <PriceContext.Provider value={{ prices, connected, lastUpdate, getPrice, getPriceChange }}>
      {children}
    </PriceContext.Provider>
  );
};

export const usePrice = () => {
  const context = useContext(PriceContext);
  if (!context) throw new Error('usePrice must be used within PriceProvider');
  return context;
};
```

### Enhanced Trade Service (`src/services/tradeService.ts`)

Updated to use backend API instead of direct Firestore operations.

```typescript
// Remove direct Firestore transaction logic
// Replace with API client calls

export const placeOrder = async (
  order: {
    symbol: string;
    shares: number;
    type: 'BUY' | 'SELL';
  }
) => {
  const { symbol, shares, type } = order;
  
  if (type === 'BUY') {
    return await apiClient.buyStock(symbol, shares);
  } else {
    return await apiClient.sellStock(symbol, shares);
  }
};

// Portfolio data now comes from backend
export const getPortfolioData = async () => {
  return await apiClient.getPortfolio();
};
```

### Watchlist Service (`src/services/watchlistService.ts`)

New service for managing user watchlists.

```typescript
export interface WatchlistItem {
  symbol: string;
  addedAt: Timestamp;
}

export const getWatchlist = async (): Promise<WatchlistItem[]> => {
  const response = await apiClient.getWatchlist();
  if (response.error) throw new Error(response.error);
  return response.data || [];
};

export const addToWatchlist = async (symbol: string): Promise<void> => {
  const response = await apiClient.addToWatchlist(symbol);
  if (response.error) throw new Error(response.error);
};

export const removeFromWatchlist = async (symbol: string): Promise<void> => {
  const response = await apiClient.removeFromWatchlist(symbol);
  if (response.error) throw new Error(response.error);
};

// Real-time listener for watchlist changes
export const subscribeToWatchlist = (
  userId: string,
  callback: (items: WatchlistItem[]) => void
): (() => void) => {
  const unsubscribe = onSnapshot(
    collection(db, 'users', userId, 'watchlist'),
    (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        symbol: doc.id,
        ...doc.data()
      })) as WatchlistItem[];
      callback(items);
    }
  );
  return unsubscribe;
};
```

### Price Alert Service (`src/services/priceAlertService.ts`)

New service for price alert management.

```typescript
export interface PriceAlert {
  id: string;
  userId: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  createdAt: Timestamp;
  triggered: boolean;
}

export interface CreatePriceAlertRequest {
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
}

export const getPriceAlerts = async (): Promise<PriceAlert[]> => {
  const response = await apiClient.getPriceAlerts();
  if (response.error) throw new Error(response.error);
  return response.data || [];
};

export const createPriceAlert = async (
  alert: CreatePriceAlertRequest
): Promise<PriceAlert> => {
  const response = await apiClient.createPriceAlert(alert);
  if (response.error) throw new Error(response.error);
  return response.data!;
};

export const deletePriceAlert = async (alertId: string): Promise<void> => {
  const response = await apiClient.deletePriceAlert(alertId);
  if (response.error) throw new Error(response.error);
};

// Real-time listener for price alerts
export const subscribeToPriceAlerts = (
  userId: string,
  callback: (alerts: PriceAlert[]) => void
): (() => void) => {
  const q = query(
    collection(db, 'priceAlerts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const alerts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as PriceAlert[];
    callback(alerts);
  });
  
  return unsubscribe;
};
```

## Data Models

### Firestore Collections

#### `users/{userId}`
```typescript
{
  uid: string;
  displayName: string;
  email: string;
  balance: number;
  totalProfit: number;
  rank: number;
  createdAt: Timestamp;
  lastActive: Timestamp;
}
```

#### `wallets/{userId}`
```typescript
{
  balance: number;
  currency: 'INR';
  updatedAt: Timestamp;
}
```

#### `holdings/{userId}_{symbol}`
```typescript
{
  uid: string;
  symbol: string;
  qty: number;
  avgPrice: number;
  updatedAt: Timestamp;
}
```

#### `orders/{orderId}`
```typescript
{
  uid: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  qty: number;
  price: number;
  cost: number;
  ts: Timestamp;
}
```

#### `watchlists/{userId}/items/{symbol}` (NEW)
```typescript
{
  symbol: string;
  addedAt: Timestamp;
}
```

#### `priceAlerts/{alertId}` (NEW)
```typescript
{
  userId: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  createdAt: Timestamp;
  triggered: boolean;
  triggeredAt?: Timestamp;
}
```

#### `portfolioSnapshots/{userId}/snapshots/{timestamp}` (NEW)
```typescript
{
  userId: string;
  timestamp: Timestamp;
  totalValue: number;
  balance: number;
  portfolioValue: number;
  holdings: Array<{
    symbol: string;
    qty: number;
    avgPrice: number;
    currentPrice: number;
    value: number;
    pnl: number;
  }>;
}
```

#### `notifications/{notificationId}`
```typescript
{
  userId: string;
  title: string;
  message: string;
  type: 'ORDER' | 'IPO' | 'PRICE_ALERT' | 'SYSTEM';
  timestamp: Timestamp;
  read: boolean;
  metadata?: {
    symbol?: string;
    orderId?: string;
    alertId?: string;
  };
}
```

#### `ipoApplications/{applicationId}` (NEW)
```typescript
{
  userId: string;
  ipoId: string;
  lots: number;
  amount: number;
  status: 'PENDING' | 'ALLOTTED' | 'REJECTED';
  appliedAt: Timestamp;
  processedAt?: Timestamp;
}
```

### Backend API Endpoints

#### Market Endpoints
- `GET /market/prices` - Get all current prices
- `GET /market/price/:symbol` - Get price for specific symbol

#### Trade Endpoints (Authenticated)
- `POST /trade/buy` - Execute buy order
  - Body: `{ symbol: string, qty: number }`
- `POST /trade/sell` - Execute sell order
  - Body: `{ symbol: string, qty: number }`

#### Portfolio Endpoints (Authenticated)
- `GET /portfolio` - Get user portfolio with current values

#### Watchlist Endpoints (Authenticated)
- `GET /watchlist` - Get user's watchlist
- `POST /watchlist` - Add symbol to watchlist
  - Body: `{ symbol: string }`
- `DELETE /watchlist/:symbol` - Remove symbol from watchlist

#### Price Alert Endpoints (Authenticated)
- `GET /alerts` - Get user's price alerts
- `POST /alerts` - Create price alert
  - Body: `{ symbol: string, targetPrice: number, condition: 'ABOVE' | 'BELOW' }`
- `DELETE /alerts/:alertId` - Delete price alert

#### AI Endpoints (Authenticated)
- `POST /ai/predict` - Get AI prediction for symbol
  - Body: `{ symbol: string }`

#### Leaderboard Endpoints
- `GET /leaderboard` - Get top traders
  - Query: `?limit=10`

#### IPO Endpoints
- `GET /ipo` - Get all IPOs
- `POST /ipo/apply` - Apply for IPO (Authenticated)
  - Body: `{ ipoId: string, lots: number }`

#### WebSocket Endpoint
- `WS /ws/market` - Real-time price updates
  - Message format: `{ type: 'snapshot' | 'tick', data: Record<string, number> }`

### Environment Variables

#### Frontend (`.env`)
```bash
VITE_API_URL=http://localhost:4000
VITE_WS_URL=ws://localhost:4000/ws/market
```

#### Backend (`.env`)
```bash
PORT=4000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
```

## Error Handling

### API Client Error Handling

```typescript
class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// In API client
private async request<T>(method: string, path: string, data?: any): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${this.baseURL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(await this.getAuthHeaders())
      },
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(this.timeout)
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      return { error: error.error || `HTTP ${response.status}` };
    }
    
    const result = await response.json();
    return { data: result };
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return { error: 'Request timeout' };
      }
      return { error: error.message };
    }
    return { error: 'Unknown error occurred' };
  }
}
```

### WebSocket Error Handling

```typescript
private handleError(event: Event): void {
  console.error('WebSocket error:', event);
  // Don't attempt reconnect on error - wait for close event
}

private handleClose(): void {
  console.log('WebSocket closed');
  this.ws = null;
  setConnected(false);
  
  if (this.reconnectAttempts < this.maxReconnectAttempts) {
    this.attemptReconnect();
  } else {
    console.error('Max reconnection attempts reached');
    // Notify user of connection failure
  }
}

private attemptReconnect(): void {
  this.reconnectAttempts++;
  console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
  
  this.reconnectTimer = setTimeout(() => {
    this.connect();
  }, this.reconnectInterval);
}
```

### Component Error Boundaries

```typescript
// Wrap main app sections with error boundaries
<ErrorBoundary fallback={<ErrorFallback />}>
  <PriceProvider>
    <App />
  </PriceProvider>
</ErrorBoundary>

// Show user-friendly error messages
const ErrorFallback: React.FC<{ error?: Error }> = ({ error }) => (
  <div className="error-container">
    <h2>Something went wrong</h2>
    <p>{error?.message || 'An unexpected error occurred'}</p>
    <button onClick={() => window.location.reload()}>Reload</button>
  </div>
);
```

### Backend Error Handling

```typescript
// Rate limiting middleware
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/trade', limiter);
app.use('/ai', rateLimit({ windowMs: 60 * 1000, max: 10 })); // Stricter for AI

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  const statusCode = err.status || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});
```

## Testing Strategy

### Unit Tests

**API Client Tests** (`src/services/apiClient.test.ts`)
- Test successful API calls with mocked fetch
- Test error handling (network errors, HTTP errors, timeouts)
- Test authentication token injection
- Test request/response transformation

**WebSocket Client Tests** (`src/services/wsClient.test.ts`)
- Test connection establishment
- Test message parsing and callback invocation
- Test reconnection logic
- Test cleanup on disconnect

**Service Tests**
- Test watchlist operations
- Test price alert creation and validation
- Test trade service integration with API client

**Component Tests**
- Test OrderSheet with API integration
- Test WatchlistScreen with real-time updates
- Test NotificationsScreen with Firestore listeners
- Test Markets component with PriceContext

### Integration Tests

**Backend API Tests** (`server/__tests__/`)
- Test trade execution flow (buy/sell)
- Test portfolio calculation accuracy
- Test watchlist CRUD operations
- Test price alert creation and triggering
- Test authentication middleware
- Test rate limiting

**End-to-End Tests**
- Test complete trade flow: login → view markets → place order → verify portfolio
- Test watchlist: add symbol → receive price updates → remove symbol
- Test price alerts: create alert → trigger condition → receive notification
- Test WebSocket reconnection during network interruption

### Testing Configuration

**Frontend Testing** (Vitest + React Testing Library)
```typescript
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/']
    }
  }
});
```

**Backend Testing** (Jest + Supertest)
```javascript
// jest.config.js
export default {
  testEnvironment: 'node',
  transform: {},
  extensionsToTreatAsEsm: ['.js'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1'
  }
};
```

### Manual Testing Checklist

- [ ] WebSocket connects and receives price updates
- [ ] Price updates reflect in all components (Markets, Portfolio, StockDetail)
- [ ] Buy/sell orders execute successfully
- [ ] Portfolio values update after trades
- [ ] Watchlist persists across sessions
- [ ] Price alerts trigger notifications
- [ ] AI predictions load correctly
- [ ] Leaderboard displays accurate rankings
- [ ] IPO applications submit successfully
- [ ] Rate limiting prevents abuse
- [ ] Error messages display user-friendly text
- [ ] Offline mode shows appropriate feedback
- [ ] WebSocket reconnects after network interruption

## Implementation Plan

### Phase 1: Core Infrastructure
1. Create API client with type definitions
2. Create WebSocket client with reconnection logic
3. Implement PriceContext provider
4. Add environment variable configuration
5. Update backend with rate limiting middleware

### Phase 2: Backend Endpoints
1. Implement watchlist endpoints
2. Implement price alert endpoints
3. Add portfolio snapshot endpoint
4. Enhance notification creation logic
5. Add IPO application endpoints

### Phase 3: Frontend Integration
1. Refactor Markets component to use PriceContext
2. Refactor Portfolio component to use API client
3. Refactor OrderSheet to use backend trade endpoints
4. Update StockDetail with live price updates
5. Implement WatchlistScreen with real-time data

### Phase 4: Advanced Features
1. Implement price alert UI and management
2. Add notification toast system
3. Integrate AI predictions with backend
4. Add portfolio performance charts
5. Implement IPO application flow

### Phase 5: Testing & Polish
1. Write unit tests for all services
2. Write integration tests for API endpoints
3. Perform end-to-end testing
4. Add error boundaries and fallbacks
5. Optimize WebSocket performance
6. Add loading states and skeletons

## Security Considerations

### Authentication
- All authenticated endpoints verify Firebase ID tokens
- Tokens refreshed automatically by Firebase SDK
- Backend validates token on every request

### Authorization
- Users can only access their own data
- Firestore security rules enforce user isolation
- Backend validates userId matches authenticated user

### Rate Limiting
- General endpoints: 100 requests per 15 minutes per IP
- AI endpoints: 10 requests per minute per IP
- Trade endpoints: 50 requests per 15 minutes per IP

### Input Validation
- Validate all user inputs on backend
- Sanitize symbol names (uppercase, alphanumeric only)
- Validate quantity > 0 and reasonable limits
- Validate price alert conditions

### WebSocket Security
- WebSocket connection on same origin
- No authentication required for public price data
- Consider adding authentication for future private channels

### Environment Variables
- Never commit `.env` files
- Use `.env.example` for documentation
- Validate required environment variables on startup
- Use different keys for development/production

## Performance Optimization

### Frontend Optimizations
- Memoize price calculations in PriceContext
- Use React.memo for expensive components
- Debounce search inputs
- Lazy load route components
- Cache API responses with stale-while-revalidate

### Backend Optimizations
- Cache frequently accessed data (prices, leaderboard)
- Use Firestore batch operations where possible
- Implement connection pooling
- Add response compression middleware
- Use CDN for static assets

### WebSocket Optimizations
- Send only changed prices (delta updates)
- Batch price updates every 2 seconds
- Implement client-side throttling for rapid updates
- Close idle connections after timeout

## Deployment Considerations

### Frontend Deployment
- Build with `npm run build`
- Deploy to Vercel/Netlify/Firebase Hosting
- Set environment variables in hosting platform
- Enable HTTPS
- Configure CORS for production API URL

### Backend Deployment
- Deploy to Railway/Render/Google Cloud Run
- Set production environment variables
- Enable HTTPS
- Configure CORS for production frontend URL
- Set up health check endpoint
- Configure auto-scaling based on load

### Database
- Firestore in production mode
- Set up proper security rules
- Enable backups
- Monitor usage and costs
- Create indexes for common queries

### Monitoring
- Set up error tracking (Sentry)
- Monitor API response times
- Track WebSocket connection health
- Monitor Firestore read/write operations
- Set up alerts for high error rates

