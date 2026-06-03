import { auth } from './firebase';
import { API_TIMEOUT_MS } from '../constants';

// ============================================================================
// Types
// ============================================================================

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface TradeResult {
  ok: boolean;
  side: 'BUY' | 'SELL';
  symbol: string;
  qty: number;
  price: number;
  cost: number;
}

export interface PortfolioHolding {
  id: string;
  uid: string;
  symbol: string;
  qty: number;
  avgPrice: number;
  ltp: number;
  value: number;
  pnl: number;
}

export interface PortfolioData {
  balance: number;
  portfolioValue: number;
  totalValue: number;
  totalPnl: number;
  unrealizedPnl: number;
  realizedPnl: number;
  totalInvestment: number;
  holdings: PortfolioHolding[];
}

// ============================================================================
// Additional Types
// ============================================================================

export interface WatchlistItem {
  symbol: string;
  addedAt?: any;
}

export interface PriceAlert {
  id: string;
  userId: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  triggered: boolean;
  createdAt?: any;
}

export interface CreatePriceAlertRequest {
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
}

export interface AIPrediction {
  growthProbability: number;
  confidenceScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  reasoning: string;
}

export interface LeaderboardEntry {
  rank: number;
  uid: string;
  name: string;
  totalValue: number;
  pnl: number;
}

export interface IPOItem {
  id: string;
  name: string;
  symbol: string;
  band: string;
  lot: number;
  minInvest: number;
  sub: string;
  status: 'OPEN' | 'UPCOMING';
  closes?: string;
  day?: number;
  estSize?: string;
}

export interface StockMetadata {
  symbol: string;
  name: string;
  sector: string;
  marketCap: string;
  peRatio: string;
  market: string;
  id: string;
}

export interface IPOApplication {
  id: string;
  ipoId: string;
  lots: number;
  amount: number;
  status: string;
}

// ============================================================================
// API Client Class
// ============================================================================

class ApiClient {
  private baseURL: string;
  private timeout: number;

  constructor(config: { baseURL: string; timeout?: number }) {
    this.baseURL = config.baseURL;
    this.timeout = config.timeout || API_TIMEOUT_MS;
  }

  private async getAuthToken(): Promise<string | null> {
    // Check for demo mode first
    if (localStorage.getItem('stockly_demo') === 'true') {
      return 'demo-token';
    }

    const user = auth.currentUser;
    if (!user) return null;
    try {
      return await user.getIdToken();
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  private async request<T>(
    method: string,
    path: string,
    data?: any,
    options?: { requiresAuth?: boolean }
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (options?.requiresAuth !== false) {
        const token = await this.getAuthToken();
        if (!token) {
          return { error: 'Unauthenticated' };
        }
        headers['Authorization'] = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseURL}${path}`, {
        method,
        headers,
        body: data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        return { error: errorData.error || `HTTP ${response.status}` };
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

  // ==========================================================================
  // Market Endpoints
  // ==========================================================================

  async getPrices(): Promise<ApiResponse<Record<string, number>>> {
    return this.request<Record<string, number>>('GET', '/market/prices', undefined, {
      requiresAuth: false,
    });
  }

  async getStocks(): Promise<ApiResponse<StockMetadata[]>> {
    return this.request<StockMetadata[]>('GET', '/api/stocks', undefined, {
      requiresAuth: false,
    });
  }

  async getPrice(symbol: string): Promise<ApiResponse<{ symbol: string; price: number }>> {
    return this.request<{ symbol: string; price: number }>(
      'GET',
      `/market/price/${symbol.toUpperCase()}`,
      undefined,
      { requiresAuth: false }
    );
  }

  // ==========================================================================
  // Trade Endpoints (Authenticated)
  // ==========================================================================

  async buyStock(symbol: string, qty: number): Promise<ApiResponse<TradeResult>> {
    return this.request<TradeResult>('POST', '/trade/buy', {
      symbol: symbol.toUpperCase(),
      qty,
    });
  }

  async sellStock(symbol: string, qty: number): Promise<ApiResponse<TradeResult>> {
    return this.request<TradeResult>('POST', '/trade/sell', {
      symbol: symbol.toUpperCase(),
      qty,
    });
  }

  // ==========================================================================
  // Portfolio Endpoints (Authenticated)
  // ==========================================================================

  async getPortfolio(): Promise<ApiResponse<PortfolioData>> {
    return this.request<PortfolioData>('GET', '/portfolio');
  }

  // ==========================================================================
  // Watchlist Endpoints (Authenticated)
  // ==========================================================================

  async getWatchlist(): Promise<ApiResponse<WatchlistItem[]>> {
    return this.request<WatchlistItem[]>('GET', '/watchlist');
  }

  async addToWatchlist(symbol: string): Promise<ApiResponse<{ ok: boolean; symbol: string }>> {
    return this.request('POST', '/watchlist', { symbol: symbol.toUpperCase() });
  }

  async removeFromWatchlist(symbol: string): Promise<ApiResponse<{ ok: boolean; symbol: string }>> {
    return this.request('DELETE', `/watchlist/${symbol.toUpperCase()}`);
  }

  // ==========================================================================
  // Price Alert Endpoints (Authenticated)
  // ==========================================================================

  async getPriceAlerts(): Promise<ApiResponse<PriceAlert[]>> {
    return this.request<PriceAlert[]>('GET', '/alerts');
  }

  async createPriceAlert(alert: CreatePriceAlertRequest): Promise<ApiResponse<PriceAlert>> {
    return this.request<PriceAlert>('POST', '/alerts', alert);
  }

  async deletePriceAlert(alertId: string): Promise<ApiResponse<{ ok: boolean }>> {
    return this.request('DELETE', `/alerts/${alertId}`);
  }

  // ==========================================================================
  // AI Endpoints (Authenticated)
  // ==========================================================================

  async getPrediction(symbol: string, priceData?: any[]): Promise<ApiResponse<AIPrediction>> {
    return this.request<AIPrediction>('POST', '/ai/predict', {
      symbol: symbol.toUpperCase(),
      priceData,
    });
  }

  // ==========================================================================
  // Leaderboard Endpoints (Public)
  // ==========================================================================

  async getLeaderboard(limit: number = 50): Promise<ApiResponse<LeaderboardEntry[]>> {
    return this.request<LeaderboardEntry[]>('GET', `/leaderboard?limit=${limit}`, undefined, {
      requiresAuth: false,
    });
  }

  // ==========================================================================
  // IPO Endpoints
  // ==========================================================================

  async getIPOs(): Promise<ApiResponse<IPOItem[]>> {
    return this.request<IPOItem[]>('GET', '/ipo', undefined, { requiresAuth: false });
  }

  async applyForIPO(ipoId: string, lots: number): Promise<ApiResponse<IPOApplication>> {
    return this.request<IPOApplication>('POST', '/ipo/apply', { ipoId, lots });
  }

  // ==========================================================================
  // Transactions Endpoints (Authenticated)
  // ==========================================================================

  async getTransactions(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('GET', '/transactions');
  }

  // ==========================================================================
  // Academy Endpoints
  // ==========================================================================

  async getAcademyModules(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('GET', '/api/academy', undefined, { requiresAuth: false });
  }

  async getAcademyProgress(): Promise<ApiResponse<string[]>> {
    return this.request<string[]>('GET', '/api/academy/progress');
  }

  async completeModule(moduleId: string, score: number): Promise<ApiResponse<{ ok: boolean }>> {
    return this.request('POST', '/api/academy/complete', { moduleId, score });
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

export const apiClient = new ApiClient({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  timeout: API_TIMEOUT_MS,
});
