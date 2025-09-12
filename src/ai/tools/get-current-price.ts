'use server';

/**
 * @fileOverview A tool to get the current market price for a currency pair.
 * In a real application, this would fetch from a live data API.
 * For now, it returns a realistic but slightly randomized price.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Simulate a database of current prices with slight randomization
const MOCK_PRICES: Record<string, { base: number; spread: number }> = {
  'EUR/USD': { base: 1.085, spread: 0.005 },
  'USD/JPY': { base: 157.25, spread: 0.5 },
  'GBP/USD': { base: 1.27, spread: 0.005 },
  'AUD/USD': { base: 0.665, spread: 0.004 },
  'USD/CAD': { base: 1.37, spread: 0.005 },
  'USD/CHF': { base: 0.9, spread: 0.004 },
  'NZD/USD': { base: 0.615, spread: 0.004 },
};

export const getCurrentPrice = ai.defineTool(
  {
    name: 'getCurrentPrice',
    description: 'Get the current market price for a given currency pair.',
    inputSchema: z.object({
      pair: z.string().describe('The currency pair, e.g., EUR/USD'),
    }),
    outputSchema: z.number(),
  },
  async ({ pair }) => {
    // In a real app, you would fetch this from a live market data API
    const priceInfo = MOCK_PRICES[pair];
    if (priceInfo) {
      // Add a random fluctuation to the base price
      const fluctuation = (Math.random() - 0.5) * priceInfo.spread;
      const simulatedPrice = priceInfo.base + fluctuation;
      return parseFloat(simulatedPrice.toFixed(pair.includes('JPY') ? 3 : 5));
    }

    // Fallback for pairs not in our mock list
    // This is a very rough estimate and should not be used for real trading.
    if (pair.includes('JPY')) {
      return 150 + Math.random() * 20;
    }
    if (pair.includes('USD')) {
      return 1 + Math.random() * 0.5;
    }
    return 1.2 + Math.random() * 0.5;
  }
);
