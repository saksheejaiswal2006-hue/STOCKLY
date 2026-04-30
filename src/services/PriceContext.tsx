import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wsClient, PriceUpdate } from './wsClient';

// ============================================================================
// Types
// ============================================================================

interface PriceContextType {
  prices: Record<string, number>;
  connected: boolean;
  marketOpen: boolean;
  stocks: any[];
  loading: boolean;
  lastUpdate: Date | null;
  getPrice: (symbol: string) => number | null;
  getPriceChange: (symbol: string, basePrice: number) => {
    change: number;
    changePercent: number;
  };
}

// ============================================================================
// Context
// ============================================================================

const PriceContext = createContext<PriceContextType | null>(null);

// ============================================================================
// Provider Component
// ============================================================================

export const PriceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const [marketOpen, setMarketOpen] = useState(true);
  const [stocks, setStocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    const initStocks = async () => {
      const { apiClient } = await import('./apiClient');
      const response = await apiClient.getStocks();
      if (response.data) {
        setStocks(response.data);
      }
      setLoading(false);
    };
    initStocks();
  }, []);

  useEffect(() => {
    // Subscribe to WebSocket price updates
    const unsubscribe = wsClient.subscribe((update: PriceUpdate) => {
      if (update.type === 'snapshot' || update.type === 'tick') {
        const { _marketOpen, ...priceData } = update.data as any;
        
        if (_marketOpen !== undefined) {
          setMarketOpen(_marketOpen);
        }
        
        setPrices((prev) => ({
          ...prev,
          ...priceData,
        }));
        
        setConnected(true);
        setLastUpdate(new Date());
      }
    });

    // Update connection status based on WebSocket state
    const checkConnection = setInterval(() => {
      setConnected(wsClient.isConnected());
    }, 1000);

    // Cleanup on unmount
    return () => {
      unsubscribe();
      clearInterval(checkConnection);
    };
  }, []);

  /**
   * Get current price for a symbol
   */
  const getPrice = useCallback(
    (symbol: string): number | null => {
      return prices[symbol.toUpperCase()] ?? null;
    },
    [prices]
  );

  /**
   * Calculate price change and percentage change
   */
  const getPriceChange = useCallback(
    (symbol: string, basePrice: number) => {
      const currentPrice = getPrice(symbol);
      if (!currentPrice) {
        return { change: 0, changePercent: 0 };
      }

      const change = currentPrice - basePrice;
      const changePercent = (change / basePrice) * 100;

      return {
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
      };
    },
    [getPrice]
  );

  const value: PriceContextType = {
    prices,
    connected,
    marketOpen,
    stocks,
    loading,
    lastUpdate,
    getPrice,
    getPriceChange,
  };

  return <PriceContext.Provider value={value}>{children}</PriceContext.Provider>;
};

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook to access price context
 * @throws Error if used outside PriceProvider
 */
export const usePrice = (): PriceContextType => {
  const context = useContext(PriceContext);
  if (!context) {
    throw new Error('usePrice must be used within PriceProvider');
  }
  return context;
};
