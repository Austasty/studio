'use server';

/**
 * @fileOverview A tool to get the current market price for a currency pair.
 * In a real application, this would fetch from a live data API.
 * For now, it returns a realistic but static price.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Simulate a database of current prices
const MOCK_PRICES: Record<string, number> = {
  'EUR/USD': 1.085,
  'USD/JPY': 157.25,
  'GBP/USD': 1.27,
  'AUD/USD': 0.665,
  'USD/CAD': 1.37,
  'USD/CHF': 0.9,
  'NZD/USD': 0.615,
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
    const price = MOCK_PRICES[pair];
    if (price) {
      return price;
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
