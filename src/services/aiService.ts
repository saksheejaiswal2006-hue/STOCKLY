import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface PredictionResult {
  growthProbability: number; // 0-100
  confidenceScore: number;    // 0-100
  riskLevel: 'Low' | 'Medium' | 'High';
  reasoning: string;
}

export const getAIPrediction = async (symbol: string, priceData: any[]): Promise<PredictionResult> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following stock price data for ${symbol} and predict the probability of growth in the next session. 
    Price data: ${JSON.stringify(priceData.slice(-30))}
    
    Provide your answer in the specified JSON format. 
    - growthProbability should be a value from 0 to 100.
    - confidenceScore should be a value from 0 to 100.
    - riskLevel must be "Low", "Medium", or "High".
    - reasoning should be a concise 2-sentence explanation of the technical pattern.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          growthProbability: { type: Type.NUMBER, description: "Probability of price increase (0-100)" },
          confidenceScore: { type: Type.NUMBER, description: "System confidence (0-100)" },
          riskLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          reasoning: { type: Type.STRING, description: "Technical explanation" }
        },
        required: ["growthProbability", "confidenceScore", "riskLevel", "reasoning"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error('AI failed to respond');
  return JSON.parse(text.trim());
};
