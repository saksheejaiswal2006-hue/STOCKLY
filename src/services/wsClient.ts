
import { WS_RECONNECT_INTERVAL_MS, WS_MAX_RECONNECT_ATTEMPTS, WS_MAX_BACKOFF_MS } from '../constants';

// ============================================================================
// Types
// ============================================================================

export interface PriceUpdate {
  type: 'snapshot' | 'tick';
  data: Record<string, number>;
}

export type PriceUpdateCallback = (update: PriceUpdate) => void;

interface WSClientConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

// ============================================================================
// WebSocket Client Class
// ============================================================================

class WSClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectInterval: number;
  private maxReconnectAttempts: number;
  private reconnectAttempts: number = 0;
  private listeners: Set<PriceUpdateCallback> = new Set();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private isIntentionalClose: boolean = false;

  constructor(config: WSClientConfig) {
    this.url = config.url;
    this.reconnectInterval = config.reconnectInterval || WS_RECONNECT_INTERVAL_MS;
    this.maxReconnectAttempts = config.maxReconnectAttempts || WS_MAX_RECONNECT_ATTEMPTS;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const ws = new WebSocket(this.url);
      this.ws = ws;

      ws.onopen = () => {
        if (this.ws === ws) this.handleOpen();
      };
      ws.onmessage = (event) => {
        if (this.ws === ws) this.handleMessage(event);
      };
      ws.onclose = () => {
        if (this.ws === ws) this.handleClose();
      };
      ws.onerror = (event) => {
        if (this.ws === ws) this.handleError(event);
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      this.attemptReconnect();
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.isIntentionalClose = true;
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }

    this.reconnectAttempts = 0;
  }

  /**
   * Subscribe to price updates
   */
  subscribe(callback: PriceUpdateCallback): () => void {
    this.listeners.add(callback);

    if (this.listeners.size === 1 && !this.ws) {
      this.connect();
    }

    return () => {
      this.listeners.delete(callback);
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }

  private handleOpen(): void {
    this.reconnectAttempts = 0;
    this.isIntentionalClose = false;
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const update: PriceUpdate = JSON.parse(event.data);

      if (!update.type || !update.data) {
        return;
      }

      this.listeners.forEach((callback) => {
        try {
          callback(update);
        } catch (error) {
          console.error('Error in price update callback:', error);
        }
      });
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  }

  private handleClose(): void {
    this.ws = null;

    if (!this.isIntentionalClose && this.listeners.size > 0) {
      this.attemptReconnect();
    }
  }

  private handleError(event: Event): void {
    console.error('WebSocket error:', event);
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    const maxDelay = WS_MAX_BACKOFF_MS;
    const actualDelay = Math.min(delay, maxDelay);

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, actualDelay);
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

// Dynamically grab the correct IP or localhost depending on where the app is opened
const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const dynamicWsUrl = `ws://${host}:4000/ws/market`;

export const wsClient = new WSClient({
  url: import.meta.env.VITE_WS_URL || dynamicWsUrl,
  reconnectInterval: WS_RECONNECT_INTERVAL_MS,
  maxReconnectAttempts: WS_MAX_RECONNECT_ATTEMPTS,
});