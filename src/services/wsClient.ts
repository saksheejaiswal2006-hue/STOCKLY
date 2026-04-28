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
    this.reconnectInterval = config.reconnectInterval || 1000; // Start with 1 second
    this.maxReconnectAttempts = config.maxReconnectAttempts || 5;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    try {
      console.log('Connecting to WebSocket:', this.url);
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => this.handleOpen();
      this.ws.onmessage = (event) => this.handleMessage(event);
      this.ws.onclose = () => this.handleClose();
      this.ws.onerror = (event) => this.handleError(event);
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
      this.ws.close();
      this.ws = null;
    }

    this.reconnectAttempts = 0;
    console.log('WebSocket disconnected');
  }

  /**
   * Subscribe to price updates
   * @returns Unsubscribe function
   */
  subscribe(callback: PriceUpdateCallback): () => void {
    this.listeners.add(callback);

    // Auto-connect when first subscriber is added
    if (this.listeners.size === 1 && !this.ws) {
      this.connect();
    }

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);

      // Auto-disconnect when last subscriber is removed
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }

  /**
   * Handle WebSocket open event
   */
  private handleOpen(): void {
    console.log('WebSocket connected');
    this.reconnectAttempts = 0; // Reset reconnect counter on successful connection
    this.isIntentionalClose = false;
  }

  /**
   * Handle WebSocket message event
   */
  private handleMessage(event: MessageEvent): void {
    try {
      const update: PriceUpdate = JSON.parse(event.data);

      // Validate message format
      if (!update.type || !update.data) {
        console.warn('Invalid WebSocket message format:', event.data);
        return;
      }

      // Notify all listeners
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

  /**
   * Handle WebSocket close event
   */
  private handleClose(): void {
    console.log('WebSocket closed');
    this.ws = null;

    // Only attempt reconnect if not intentionally closed and have listeners
    if (!this.isIntentionalClose && this.listeners.size > 0) {
      this.attemptReconnect();
    }
  }

  /**
   * Handle WebSocket error event
   */
  private handleError(event: Event): void {
    console.error('WebSocket error:', event);
    // Don't attempt reconnect here - wait for close event
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    const maxDelay = 30000; // Cap at 30 seconds
    const actualDelay = Math.min(delay, maxDelay);

    console.log(
      `Reconnecting in ${actualDelay}ms... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`
    );

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, actualDelay);
  }

  /**
   * Get current connection state
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

export const wsClient = new WSClient({
  url: import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws/market',
  reconnectInterval: 1000,
  maxReconnectAttempts: 5,
});
