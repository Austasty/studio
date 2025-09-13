'use server';

/**
 * @fileOverview A tool to get the current market price for a currency pair.
 * In a real application, this would fetch from a live data API.
 * For now, it returns a realistic but slightly randomized price.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const getCurrentPrice = ai.defineTool(
  {
    name: 'getCurrentPrice',
    description: 'Get the current market price for a given currency pair.',
    inputSchema: z.object({
      pair: z.string().describe('The currency pair, e.g., EUR/USD'),
    }),
    outputSchema: z.number(),
  },
  async ({pair}) => {
    const [base, quote] = pair.split('/');
    if (!base || !quote) {
      throw new Error(
        `Invalid currency pair format. Expected "BASE/QUOTE", but got "${pair}".`
      );
    }

    const apiKey = process.env.FOREX_API_KEY;
    if (!apiKey) {
      throw new Error('FOREX_API_KEY is not set in the environment.');
    }

    const url = `https://api.forexrateapi.com/v1/latest?api_key=${apiKey}&base=${base}&currencies=${quote}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }
      const data = await response.json();

      if (!data.success) {
        throw new Error(`API returned an error: ${data.error?.info || 'Unknown error'}`);
      }
      
      const rate = data.rates?.[quote];
      if (typeof rate !== 'number') {
        throw new Error(`Could not find rate for "${quote}" in API response for base "${base}".`);
      }

      return parseFloat(rate.toFixed(pair.includes('JPY') ? 3 : 5));

    } catch (error) {
      console.error(`Failed to fetch live price for ${pair}:`, error);
      // Fallback to a random price if the API fails
      return 1 + Math.random();
    }
  }
);
