import { apiClient } from './apiClient';
import { AI_CACHE_DURATION_MS } from '../constants';

export interface PredictionResult {
  growthProbability: number; // 0-100
  confidenceScore: number;    // 0-100
  riskLevel: 'Low' | 'Medium' | 'High';
  reasoning: string;
}

// Cache for predictions to reduce API calls
interface CacheEntry {
  prediction: PredictionResult;
  timestamp: number;
}

const predictionCache = new Map<string, CacheEntry>();
const CACHE_DURATION = AI_CACHE_DURATION_MS;

export const getAIPrediction = async (symbol: string, priceData?: any[]): Promise<PredictionResult> => {
  // Check cache first
  const cacheKey = symbol.toUpperCase();
  const cached = predictionCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.prediction;
  }

  // Call backend API
  const response = await apiClient.getPrediction(symbol, priceData);
  
  if (response.error) {
    throw new Error(response.error);
  }
  
  if (!response.data) {
    throw new Error('No prediction data received');
  }

  // Cache the result
  predictionCache.set(cacheKey, {
    prediction: response.data,
    timestamp: Date.now(),
  });

  return response.data;
};

// Clear cache for a specific symbol
export const clearPredictionCache = (symbol?: string) => {
  if (symbol) {
    predictionCache.delete(symbol.toUpperCase());
  } else {
    predictionCache.clear();
  }
};
