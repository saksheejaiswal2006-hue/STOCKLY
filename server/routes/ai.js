import { Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

export const aiRouter = Router();

const SCHEMA = {
  type: Type.OBJECT,
  properties: {
    growthProbability: { type: Type.NUMBER },
    confidenceScore:   { type: Type.NUMBER },
    riskLevel:         { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
    reasoning:         { type: Type.STRING },
  },
  required: ['growthProbability', 'confidenceScore', 'riskLevel', 'reasoning'],
};

aiRouter.post('/predict', async (req, res, next) => {
  try {
    const { symbol, priceData } = req.body;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(503).json({ error: 'GEMINI_API_KEY not set' });

    const ai = new GoogleGenAI({ apiKey: key });
    const resp = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: `Analyze stock ${symbol}. Price data: ${JSON.stringify((priceData || []).slice(-30))}. Predict growth probability for next session.`,
      config: { responseMimeType: 'application/json', responseSchema: SCHEMA },
    });

    const text = resp.text;
    if (!text) return res.status(502).json({ error: 'Empty AI response' });

    res.json(JSON.parse(text.trim()));
  } catch (e) {
    next(e);
  }
});
