import { Router } from 'express';
import { SERVER_CONFIG, TRADING_CONFIG } from '../config.js';

export const aiRouter = Router();

const MODELS = [
  'google/gemma-4-26b-a4b-it:free',
  'google/gemma-4-31b-it:free',
  'poolside/laguna-m.1:free',
  'poolside/laguna-xs.2:free'
];

aiRouter.post('/predict', async (req, res, next) => {
  try {
    const { symbol, priceData } = req.body;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    if (req.uid === TRADING_CONFIG.DEMO_USER_ID) {
      // Return a simulated prediction for demo user
      return res.json({
        growthProbability: 85,
        confidenceScore: 92,
        riskLevel: 'Medium',
        reasoning: 'Pattern detected matches a high-probability "Cup and Handle" formation seen in similar volatility regimes over the past 3 seasons. Confirmed by Relative Strength Index (RSI) diverging from price action.'
      });
    }

    const key = SERVER_CONFIG.OPENROUTER_API_KEY;
    if (!key) return res.status(503).json({ error: 'OPENROUTER_API_KEY not set' });

    const prompt = `Analyze stock ${symbol}. Price data: ${JSON.stringify((priceData || []).slice(-30))}. 
    Predict growth probability for next session.
    Return ONLY a JSON object with the following fields: 
    - growthProbability (a number between 0 and 100)
    - confidenceScore (a number between 0 and 100)
    - riskLevel (one of: "Low", "Medium", "High")
    - reasoning (a brief string explanation)

    Do not include any other text, markdown formatting, or code blocks. Just the raw JSON object.`;

    let lastError = null;
    
    for (const model of MODELS) {
      try {
        console.log(`AI Attempting prediction with model: ${model}`);
        
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${key}`,
            'HTTP-Referer': 'http://localhost:3000', // Optional
            'X-Title': 'Stockly App', // Optional
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: model,
            messages: [
              { role: 'system', content: 'You are a financial analysis assistant that provides predictions strictly in valid JSON format.' },
              { role: 'user', content: prompt }
            ],
            response_format: { type: 'json_object' }
          })
        });

        if (!response.ok) {
          const errData = await response.text();
          throw new Error(`HTTP ${response.status}: ${errData}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        
        if (!content) throw new Error('Empty response content');

        // Try to parse the content. If the model included markdown blocks, strip them out.
        const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
        const result = JSON.parse(cleanContent);
        
        return res.json(result);
      } catch (e) {
        console.warn(`Model ${model} failed:`, e.message);
        lastError = e;
        continue; // Try next model
      }
    }

    throw lastError || new Error('All models failed to provide a response');
  } catch (e) {
    console.error('AI Final Error:', e);
    next(e);
  }
});
