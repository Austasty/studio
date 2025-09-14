'use server';

/**
 * @fileOverview A tool to get historical OHLC data for a currency pair and timeframe.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const getChartData = ai.defineTool(
  {
    name: 'getChartData',
    description:
      'Get historical Open, High, Low, Close (OHLC) data for a given currency pair and timeframe.',
    inputSchema: z.object({
      pair: z.string().describe('The currency pair, e.g., EUR/USD'),
      timeframe: z
        .string()
        .describe(
          'The chart timeframe, e.g., M1, M5, M15, M30, H1, H4, D1, W1, MN'
        ),
    }),
    outputSchema: z.string().describe('A string containing recent OHLC data in a readable format.'),
  },
  async ({pair, timeframe}) => {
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

    // The timeframe endpoint seems to be the correct one for getting OHLC data.
    const url = `https://api.forexrateapi.com/v1/timeframe?api_key=${apiKey}&base=${base}&currencies=${quote}&resolution=${timeframe}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
          `API request failed with status ${response.status}: ${errorBody}`
        );
      }
      const data = await response.json();

      if (!data.success) {
        throw new Error(
          `API returned an error: ${data.error?.info || 'Unknown error'}`
        );
      }
      
      const rates = data.rates;
      if (!rates || Object.keys(rates).length === 0) {
        return `No historical chart data could be found for ${pair} on the ${timeframe} timeframe. The API returned no rates.`;
      }

      // Format the data into a string that the AI can easily parse.
      return JSON.stringify(rates, null, 2);

    } catch (error) {
      console.error(`Failed to fetch chart data for ${pair} (${timeframe}):`, error);
      return `Failed to fetch chart data. Inform the user that technical analysis could not be performed. Error: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
);
