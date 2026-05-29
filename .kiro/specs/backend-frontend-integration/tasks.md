# Implementation Plan: Backend-Frontend Integration

## Overview

This implementation plan transforms the Stockly frontend from using mock data and direct Firestore operations to a fully integrated client-server architecture. The backend API server provides RESTful endpoints for trading operations, real-time price updates via WebSocket, and integration with external services (Firebase Auth, Firestore, Gemini AI).

   
## Tasks

### Phase 1: Core Infrastructure

- [x] 1. Set up environment configuration and dependencies
  - Add `VITE_API_URL` and `VITE_WS_URL` to frontend `.env.example`
  - Add `PORT`, `ALLOWED_ORIGINS`, `GEMINI_API_KEY`, `GOOGLE_APPLICATION_CREDENTIALS` to backend `.env.example`
  - Install `express-rate-limit` dependency in server/package.json
  - Create `.env` files from examples for local development
  - _Requirements: Environment variable configuration, rate limiting setup_

- [x] 2. Create API client service with type-safe HTTP methods
  - Create `src/services/apiClient.ts` with `ApiClient` class
  - Implement core request method with timeout, auth token injection, and error handling
  - Implement market endpoints: `getPrices()`, `getPrice(symbol)`
  - Implement trade endpoints: `buyStock()`, `sellStock()`
  - Implement portfolio endpoint: `getPortfolio()`
  - Export singleton `apiClient` instance with configuration from environment variables
  - _Requirements: Type-safe API client, authentication token injection, timeout handling_

- [ ]* 2.1 Write unit tests for API client
  - Test successful API calls with mocked fetch
  - Test error handling (network errors, HTTP errors, timeouts)
  - Test authentication token injection
  - Test request/response transformation
  - _Requirements: API client reliability_

- [x] 3. Create WebSocket client with automatic reconnection
  - Create `src/services/wsClient.ts` with `WSClient` class
  - Implement connection lifecycle: `connect()`, `disconnect()`, `subscribe()`
  - Implement message handling for `snapshot` and `tick` message types
  - Implement automatic reconnection with exponential backoff (max 5 attempts)
  - Handle WebSocket events: `onopen`, `onmessage`, `onclose`, `onerror`
  - Export singleton `wsClient` instance with configuration from environment variables
  - _Requirements: Real-time price streaming, automatic reconnection, connection state management_

- [ ]* 3.1 Write unit tests for WebSocket client
  - Test connection establishment and message parsing
  - Test reconnection logic with mocked WebSocket
  - Test callback invocation on price updates
  - Test cleanup on disconnect
  - _Requirements: WebSocket reliability_

- [x] 4. Implement PriceContext for centralized price state management
  - Create `src/services/PriceContext.tsx` with `PriceProvider` component
  - Implement state: `prices`, `connected`, `lastUpdate`
  - Connect to WebSocket on mount, handle snapshot and tick updates
  - Implement `getPrice(symbol)` helper to retrieve current price
  - Implement `getPriceChange(symbol, basePrice)` helper to calculate change and percentage
  - Export `usePrice()` hook for component access
  - _Requirements: Centralized price state, real-time updates, price calculation helpers_

- [ ]* 4.1 Write unit tests for PriceContext
  - Test price state updates from WebSocket messages
  - Test `getPrice()` and `getPriceChange()` calculations
  - Test connection state management
  - Test cleanup on unmount
  - _Requirements: PriceContext reliability_

- [x] 5. Add rate limiting middleware to backend
  - Import `express-rate-limit` in `server/server.js`
  - Create general rate limiter: 100 requests per 15 minutes
  - Create strict AI rate limiter: 10 requests per minute
  - Apply general limiter to `/trade` routes
  - Apply strict limiter to `/ai` routes
  - _Requirements: Rate limiting to prevent abuse_

- [x] 6. Checkpoint - Verify core infrastructure
  - Ensure API client can make authenticated requests
  - Ensure WebSocket client connects and receives messages
  - Ensure PriceContext updates state from WebSocket
  - Ensure rate limiting middleware is active
  - Ask the user if questions arise

### Phase 2: Backend Endpoints

- [x] 7. Implement watchlist backend endpoints
  - Create `server/routes/watchlist.js` with Express router
  - Implement `GET /watchlist` - fetch user's watchlist from Firestore subcollection
  - Implement `POST /watchlist` - add symbol to user's watchlist with validation
  - Implement `DELETE /watchlist/:symbol` - remove symbol from watchlist
  - Add authentication middleware to all routes
  - Validate symbol format (uppercase, alphanumeric only)
  - _Requirements: Watchlist CRUD operations, user-specific data isolation_

- [ ]* 7.1 Write integration tests for watchlist endpoints
  - Test GET /watchlist returns user's watchlist
  - Test POST /watchlist adds symbol successfully
  - Test DELETE /watchlist/:symbol removes symbol
  - Test authentication requirement
  - Test symbol validation
  - _Requirements: Watchlist endpoint reliability_

- [x] 8. Implement price alert backend endpoints
  - Create `server/routes/alerts.js` with Express router
  - Implement `GET /alerts` - fetch user's price alerts from Firestore
  - Implement `POST /alerts` - create price alert with validation (symbol, targetPrice, condition)
  - Implement `DELETE /alerts/:alertId` - delete price alert (verify ownership)
  - Add authentication middleware to all routes
  - Validate targetPrice > 0 and condition is 'ABOVE' or 'BELOW'
  - _Requirements: Price alert CRUD operations, input validation, ownership verification_

- [ ]* 8.1 Write integration tests for price alert endpoints
  - Test GET /alerts returns user's alerts
  - Test POST /alerts creates alert with valid data
  - Test POST /alerts rejects invalid data (negative price, invalid condition)
  - Test DELETE /alerts/:alertId removes alert
  - Test DELETE /alerts/:alertId rejects unauthorized deletion
  - _Requirements: Price alert endpoint reliability_

- [x] 9. Implement portfolio snapshot endpoint
  - Create `GET /portfolio` endpoint in `server/routes/portfolio.js`
  - Fetch user's holdings from Firestore
  - Fetch current prices for all held symbols
  - Calculate current value, P&L, and total portfolio value
  - Return portfolio data with balance, holdings array, and totals
  - Add authentication middleware
  - _Requirements: Portfolio calculation with current prices, P&L calculation_

- [ ]* 9.1 Write integration tests for portfolio endpoint
  - Test GET /portfolio returns accurate portfolio data
  - Test portfolio calculations (current value, P&L, totals)
  - Test with empty portfolio
  - Test with multiple holdings
  - _Requirements: Portfolio calculation accuracy_

- [x] 10. Enhance notification creation logic
  - Create `server/lib/notifications.js` helper module
  - Implement `createNotification(userId, title, message, type, metadata)` function
  - Add notification creation to trade endpoints (order confirmation)
  - Add notification creation to price alert trigger logic (future background job)
  - Store notifications in `notifications` collection with timestamp and read status
  - _Requirements: Notification creation for orders and alerts_

- [x] 11. Implement IPO application endpoints
  - Create `server/routes/ipo.js` with Express router
  - Implement `GET /ipo` - fetch all IPOs from Firestore
  - Implement `POST /ipo/apply` - create IPO application (authenticated)
  - Validate lots > 0 and calculate total amount
  - Check user balance and deduct application amount
  - Create application document in `ipoApplications` collection
  - Create notification for successful application
  - _Requirements: IPO listing, application submission, balance validation_

- [ ]* 11.1 Write integration tests for IPO endpoints
  - Test GET /ipo returns all IPOs
  - Test POST /ipo/apply creates application successfully
  - Test POST /ipo/apply rejects insufficient balance
  - Test POST /ipo/apply validates lots > 0
  - Test notification creation on successful application
  - _Requirements: IPO endpoint reliability_

- [x] 12. Checkpoint - Verify backend endpoints
  - Ensure all endpoints return correct data formats
  - Ensure authentication is enforced on protected routes
  - Ensure input validation rejects invalid data
  - Ensure Firestore operations complete successfully
  - Ask the user if questions arise

### Phase 3: Frontend Integration

- [x] 13. Add API client endpoints for watchlist, alerts, AI, leaderboard, and IPO
  - Add watchlist methods to `src/services/apiClient.ts`: `getWatchlist()`, `addToWatchlist()`, `removeFromWatchlist()`
  - Add price alert methods: `getPriceAlerts()`, `createPriceAlert()`, `deletePriceAlert()`
  - Add AI method: `getPrediction(symbol)`
  - Add leaderboard method: `getLeaderboard(limit?)`
  - Add IPO methods: `getIPOs()`, `applyForIPO(ipoId, lots)`
  - _Requirements: Complete API client coverage for all backend endpoints_

- [x] 14. Integrate PriceContext into App.tsx
  - Wrap `<App />` with `<PriceProvider>` in `src/main.tsx`
  - Ensure PriceContext is available to all components
  - Add error boundary around PriceProvider
  - _Requirements: Global price state availability_

- [x] 15. Refactor Markets component to use PriceContext
  - Import `usePrice()` hook in `src/components/Markets.tsx`
  - Replace mock price data with `prices` from PriceContext
  - Use `getPrice(symbol)` to display current prices
  - Use `getPriceChange(symbol, basePrice)` to display price changes
  - Show connection status indicator using `connected` state
  - _Requirements: Real-time price display in Markets screen_

- [x] 16. Refactor Portfolio component to use API client and PriceContext
  - Import `apiClient` and `usePrice()` in `src/components/Portfolio.tsx`
  - Fetch portfolio data from `apiClient.getPortfolio()` on mount
  - Use `getPrice(symbol)` to display current prices for holdings
  - Calculate real-time P&L using current prices from PriceContext
  - Display loading state while fetching portfolio
  - Handle errors with user-friendly messages
  - _Requirements: Backend-integrated portfolio with real-time values_

- [x] 17. Refactor OrderSheet to use backend trade endpoints
  - Import `apiClient` in `src/components/OrderSheet.tsx`
  - Replace `placeOrder()` from tradeService with `apiClient.buyStock()` or `apiClient.sellStock()`
  - Remove direct Firestore transaction logic
  - Implement optimistic UI updates (show pending state)
  - Handle API errors and display error messages
  - Show success confirmation after trade execution
  - _Requirements: Backend-integrated trade execution_

- [ ]* 17.1 Write component tests for OrderSheet
  - Test buy order submission with mocked API client
  - Test sell order submission
  - Test error handling and error message display
  - Test optimistic UI updates
  - _Requirements: OrderSheet reliability_

- [x] 18. Update StockDetail component with live price updates
  - Import `usePrice()` in `src/components/StockDetail.tsx`
  - Replace static price with `getPrice(symbol)` from PriceContext
  - Display real-time price changes and percentage
  - Update chart data with live prices (if applicable)
  - Show last update timestamp from PriceContext
  - _Requirements: Real-time price display in stock detail view_

- [x] 19. Checkpoint - Verify frontend integration
  - Ensure Markets displays real-time prices from WebSocket
  - Ensure Portfolio fetches data from backend API
  - Ensure OrderSheet executes trades via backend
  - Ensure StockDetail shows live price updates
  - Ask the user if questions arise

### Phase 4: Advanced Features

- [x] 20. Create watchlist service and integrate WatchlistScreen
  - Create `src/services/watchlistService.ts` with API client integration
  - Implement `getWatchlist()`, `addToWatchlist()`, `removeFromWatchlist()` functions
  - Implement `subscribeToWatchlist()` for real-time Firestore listener
  - Update `src/components/WatchlistScreen.tsx` to use watchlist service
  - Display watchlist items with real-time prices from PriceContext
  - Add UI for adding/removing symbols from watchlist
  - Show loading and error states
  - _Requirements: Watchlist management with real-time price updates_

- [ ]* 20.1 Write component tests for WatchlistScreen
  - Test watchlist display with mocked data
  - Test add symbol functionality
  - Test remove symbol functionality
  - Test real-time price updates
  - _Requirements: WatchlistScreen reliability_

- [x] 21. Create price alert service and UI
  - Create `src/services/priceAlertService.ts` with API client integration
  - Implement `getPriceAlerts()`, `createPriceAlert()`, `deletePriceAlert()` functions
  - Implement `subscribeToPriceAlerts()` for real-time Firestore listener
  - Create price alert management UI in `src/components/ProfileScreen.tsx` or dedicated screen
  - Add form to create new price alerts (symbol, target price, condition)
  - Display list of active price alerts with delete option
  - Show triggered alerts with visual indicator
  - _Requirements: Price alert creation and management UI_

- [ ]* 21.1 Write component tests for price alert UI
  - Test alert creation form submission
  - Test alert list display
  - Test alert deletion
  - Test form validation
  - _Requirements: Price alert UI reliability_

- [x] 22. Implement notification toast system
  - Create `src/components/NotificationToast.tsx` component
  - Implement toast display with auto-dismiss (5 seconds)
  - Add toast context or state management for global toast queue
  - Integrate toast notifications for trade confirmations
  - Integrate toast notifications for price alert triggers
  - Add notification badge to Navigation component
  - _Requirements: Real-time notification display_

- [x] 23. Integrate AI predictions with backend
  - Update `src/services/aiService.ts` to use `apiClient.getPrediction()`
  - Remove direct Gemini API calls from frontend
  - Update `src/components/AIPrediction.tsx` to use updated aiService
  - Display loading state while fetching prediction
  - Handle errors and rate limiting messages
  - Cache predictions to reduce API calls
  - _Requirements: Backend-integrated AI predictions_

- [ ]* 23.1 Write component tests for AIPrediction
  - Test prediction display with mocked data
  - Test loading state
  - Test error handling
  - Test rate limiting message display
  - _Requirements: AIPrediction reliability_

- [x] 24. Add portfolio performance charts
  - Create `src/components/PortfolioChart.tsx` component
  - Fetch portfolio snapshots from Firestore (if available) or calculate from current data
  - Display line chart showing portfolio value over time using recharts
  - Show total value, P&L, and percentage change
  - Add time range selector (1D, 1W, 1M, 3M, 1Y, ALL)
  - Integrate chart into Portfolio component
  - _Requirements: Portfolio performance visualization_

- [x] 25. Implement IPO application flow
  - Update `src/components/IPOScreen.tsx` to fetch IPOs from `apiClient.getIPOs()`
  - Add IPO application form with lot selection
  - Validate user balance before submission
  - Submit application via `apiClient.applyForIPO()`
  - Display application status and confirmation
  - Show user's IPO applications with status
  - _Requirements: IPO listing and application submission_

- [ ]* 25.1 Write component tests for IPOScreen
  - Test IPO list display
  - Test application form submission
  - Test balance validation
  - Test application status display
  - _Requirements: IPOScreen reliability_

- [x] 26. Checkpoint - Verify advanced features
  - Ensure watchlist displays and updates correctly
  - Ensure price alerts can be created and managed
  - Ensure notifications display as toasts
  - Ensure AI predictions load from backend
  - Ensure portfolio charts display correctly
  - Ensure IPO applications submit successfully
  - Ask the user if questions arise

### Phase 5: Testing & Polish
- [x] 27. Update Firestore security rules
  - Review and update `firestore.rules` for new collections (watchlists, priceAlerts, ipoApplications)
  - Ensure users can only read/write their own watchlist items
  - Ensure users can only read/write their own price alerts
  - Ensure users can only read their own IPO applications
  - Ensure notifications are readable only by the target user
  - Test security rules with Firebase emulator or console
  - _Requirements: Data security and user isolation_

- [x] 28. Add error boundaries and fallback UI
  - Create `src/components/ErrorBoundary.tsx` component
  - Wrap main app sections with error boundaries
  - Create `src/components/ErrorFallback.tsx` for user-friendly error display
  - Add reload button to error fallback
  - Log errors to console (or error tracking service in production)
  - _Requirements: Graceful error handling_

- [x] 29. Add loading states and skeleton screens
  - Create `src/components/SkeletonLoader.tsx` component
  - Add loading skeletons to Markets, Portfolio, WatchlistScreen
  - Add loading spinners to OrderSheet during trade execution
  - Add loading indicators to AI prediction requests
  - Ensure smooth transitions between loading and loaded states
  - _Requirements: Improved user experience during data loading_

- [x] 30. Optimize WebSocket performance
  - Implement delta updates (send only changed prices) in backend WebSocket server
  - Add client-side throttling for rapid price updates (use requestAnimationFrame)
  - Implement connection timeout and idle connection cleanup in backend
  - Add WebSocket connection health monitoring
  - _Requirements: Efficient real-time data streaming_

- [x] 31. Add comprehensive error handling
  - Ensure all API calls have try-catch blocks
  - Display user-friendly error messages for common errors (network, auth, validation)
  - Add retry logic for transient errors (network timeouts)
  - Log errors for debugging (console in dev, error tracking in prod)
  - Add offline mode detection and user feedback
  - _Requirements: Robust error handling_

- [ ]* 32. Write end-to-end tests
  - Test complete trade flow: login → view markets → place order → verify portfolio
  - Test watchlist flow: add symbol → receive price updates → remove symbol
  - Test price alert flow: create alert → trigger condition → receive notification
  - Test WebSocket reconnection during network interruption
  - Test IPO application flow: view IPOs → apply → verify balance deduction
  - _Requirements: End-to-end functionality verification_

- [x] 33. Perform manual testing checklist
  - Verify WebSocket connects and receives price updates
  - Verify price updates reflect in all components (Markets, Portfolio, StockDetail)
  - Verify buy/sell orders execute successfully
  - Verify portfolio values update after trades
  - Verify watchlist persists across sessions
  - Verify price alerts trigger notifications
  - Verify AI predictions load correctly
  - Verify leaderboard displays accurate rankings
  - Verify IPO applications submit successfully
  - Verify rate limiting prevents abuse
  - Verify error messages display user-friendly text
  - Verify offline mode shows appropriate feedback
  - Verify WebSocket reconnects after network interruption
  - _Requirements: Comprehensive manual testing_

- [x] 34. Final checkpoint - Production readiness
  - Ensure all tests pass
  - Ensure no console errors in browser
  - Ensure backend handles errors gracefully
  - Ensure environment variables are documented
  - Ensure README is updated with setup instructions
  - Ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references the design document sections for detailed implementation guidance
- Checkpoints ensure incremental validation and provide opportunities for user feedback
- The implementation assumes TypeScript for type safety throughout the stack
- All authenticated endpoints require Firebase ID token verification
- Rate limiting is applied to prevent abuse (general: 100 req/15min, AI: 10 req/min)
- WebSocket provides real-time price updates with automatic reconnection
- Frontend uses React Context for centralized price state management
- Backend uses Express with Firestore for data persistence
- Security rules enforce user data isolation in Firestore
