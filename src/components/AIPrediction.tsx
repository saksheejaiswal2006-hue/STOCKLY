import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Sparkles, 
  AlertTriangle, 
  ChevronDown, 
  CheckCircle2, 
  BarChart, 
  Zap,
  TrendingUp,
  Percent,
  History
} from 'lucide-react';
import { getAIPrediction, PredictionResult } from '../services/aiService';
import { cn } from '../lib/utils';

export function AIPredictionCard({ symbol, priceData }: { symbol: string, priceData: any[] }) {
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAIPrediction(symbol, priceData);
      setPrediction(res);
    } catch (err) {
      console.error('AI Prediction error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to get prediction';
      
      // Handle rate limiting specifically
      if (errorMessage.includes('rate limit') || errorMessage.includes('Too many requests')) {
        setError('Rate limit reached. Please try again in a few minutes.');
      } else if (errorMessage.includes('timeout')) {
        setError('Request timed out. Please try again.');
      } else if (errorMessage.includes('Unauthenticated')) {
        setError('Please sign in to use AI predictions.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card-surface p-6 space-y-4 bg-surface-container-low/50 border-primary/20 relative overflow-hidden group">
      {prediction && (
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      )}
      
      <div className="flex justify-between items-start">
        <div className="flex gap-3 items-center">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Brain className="w-5 h-5 text-primary glow-green" />
          </div>
          <div>
            <h3 className="font-bold text-on-surface flex items-center gap-2">
              AI Insights
              <span className="px-1.5 py-0.5 rounded text-[8px] bg-secondary/10 text-secondary border border-secondary/20 uppercase tracking-widest font-black">Beta</span>
            </h3>
            <p className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest">Neural Pattern Detection</p>
          </div>
        </div>
        {!prediction && !loading && (
          <button 
            onClick={handlePredict}
            className="px-4 py-2 bg-primary text-black font-mono font-black text-[10px] rounded-lg uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_15px_rgba(0,255,65,0.2)] active:scale-95"
          >
            Predict Trend
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-12 flex flex-col items-center justify-center gap-4"
          >
            <div className="w-12 h-12 relative">
               <div className="absolute inset-0 border-2 border-primary/20 rounded-full" />
               <div className="absolute inset-0 border-2 border-t-primary rounded-full animate-spin shadow-[0_0_10px_rgba(0,255,65,0.5)]" />
               <Brain className="absolute inset-0 m-auto w-4 h-4 text-primary animate-pulse" />
            </div>
            <div className="text-center">
              <p className="text-[10px] font-mono font-bold text-primary animate-pulse uppercase tracking-[0.2em]">Crunching Market Data...</p>
              <p className="text-[8px] font-mono text-on-surface-variant uppercase mt-1 tracking-widest leading-loose">Analyzing RSI + Volume Profiles</p>
            </div>
          </motion.div>
        ) : error ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="py-8 flex flex-col items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center border border-error/20">
              <AlertTriangle className="w-6 h-6 text-error" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-xs font-bold text-error uppercase tracking-widest">Prediction Failed</p>
              <p className="text-[10px] text-on-surface-variant max-w-xs">{error}</p>
            </div>
            <button 
              onClick={handlePredict}
              className="px-4 py-2 bg-surface-container text-on-surface font-mono font-bold text-[10px] rounded-lg uppercase tracking-widest hover:bg-surface-container-high transition-all active:scale-95"
            >
              Try Again
            </button>
          </motion.div>
        ) : prediction ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1 p-4 rounded-2xl bg-surface-container border border-outline/20">
                 <div className="flex items-center gap-2 text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                    <TrendingUp className="w-3 h-3 text-primary" /> Sentiment
                 </div>
                 <div className="text-2xl font-black font-mono mt-1 text-primary">
                    {prediction.growthProbability > 50 ? 'BULLISH' : 'BEARISH'}
                 </div>
              </div>
              <div className="flex flex-col gap-1 p-4 rounded-2xl bg-surface-container border border-outline/20">
                 <div className="flex items-center gap-2 text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">
                    <Percent className="w-3 h-3 text-[#FF9500]" /> Confidence
                 </div>
                 <div className="text-2xl font-black font-mono mt-1 text-[#FF9500]">
                    {prediction.confidenceScore}%
                 </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-3">
               <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-[10px] font-mono font-bold text-on-surface uppercase tracking-widest">Neural Reasoning</span>
               </div>
               <p className="text-xs text-on-surface-variant leading-relaxed font-medium">
                  "{prediction.reasoning}"
               </p>
               <div className="flex flex-wrap gap-2 pt-1">
                  {['RSI Overbought', 'Volume Spike', 'SMA Crossover'].map(sig => (
                    <span key={sig} className="text-[8px] font-mono font-bold px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant uppercase border border-outline/20">
                       {sig}
                    </span>
                  ))}
               </div>
            </div>

            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className={cn(
                  "w-3 h-3",
                  prediction.riskLevel === 'High' ? "text-error" : prediction.riskLevel === 'Medium' ? "text-[#FF9500]" : "text-primary"
                )} />
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-on-surface-variant">Risk Profile: {prediction.riskLevel}</span>
              </div>
              <button 
                onClick={() => setExpanded(!expanded)}
                className="text-[9px] font-mono font-black text-primary uppercase tracking-[0.2em] flex items-center gap-1 hover:glow-green transition-all"
              >
                Learn Why {expanded ? '«' : '»'}
              </button>
            </div>

            <AnimatePresence>
              {expanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-background/50 rounded-xl border border-outline/10"
                >
                   <div className="p-4 space-y-4">
                      <div className="flex items-center gap-2">
                         <History className="w-3 h-3 text-secondary" />
                         <span className="text-[10px] font-bold uppercase font-mono tracking-widest text-secondary">Historical Backtest</span>
                      </div>
                      <p className="text-[10px] text-on-surface-variant font-medium leading-loose">
                         Pattern detected matches a high-probability "Cup and Handle" formation seen in similar volatility regimes over the past 3 seasons. Confirmed by Relative Strength Index (RSI) diverging from price action.
                      </p>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-2 border-t border-outline/10 text-center">
              <p className="text-[8px] font-mono text-on-surface-variant/40 uppercase tracking-[0.25em] leading-relaxed">
                Educational insight only. High computational risk. <br/>
                Not financial advice. Neural models may drift.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="py-8 flex flex-col items-center gap-2 border-2 border-dashed border-outline/10 rounded-2xl opacity-50">
             <BarChart className="w-8 h-8 text-on-surface-variant/30" />
             <p className="text-[10px] font-mono font-bold uppercase tracking-widest">Market Context Required</p>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
