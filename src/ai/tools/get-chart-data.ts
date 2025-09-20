'use server';
import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import axios from 'axios';

// Define the schema for the output of the getChartData tool.
export const ChartDataSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the key technical analysis points derived from the historical data, including trend, RSI, MAs, and S/R levels.'
    ),
  rsi: z.number().describe('The calculated 14-period Relative Strength Index.'),
  sma20: z.number().describe('The calculated 20-period Simple Moving Average.'),
  sma50: z.number().describe('The calculated 50-period Simple Moving Average.'),
  support: z.number().describe('The most recent significant support level.'),
  resistance: z
    .number()
    .describe('The most recent significant resistance level.'),
});
export type ChartData = z.infer<typeof ChartDataSchema>;

// Helper function to calculate RSI
const calculateRSI = (prices: number[], period = 14): number => {
  let gains = 0;
  let losses = 0;

  for (let i = 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i - 1];
    if (diff >= 0) {
      gains += diff;
    } else {
      losses -= diff;
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
};

// Helper function to calculate SMA
const calculateSMA = (prices: number[], period: number): number => {
  const slice = prices.slice(0, period);
  const sum = slice.reduce((acc, val) => acc + val, 0);
  return sum / period;
};

// Helper function to find Support and Resistance
const findSupportResistance = (
  prices: number[]
): {support: number; resistance: number} => {
  if (prices.length === 0) return {support: 0, resistance: 0};
  const currentPrice = prices[0];
  let support = 0;
  let resistance = Infinity;

  const sortedUniques = [...new Set(prices)].sort((a, b) => a - b);

  for (let i = sortedUniques.length - 1; i >= 0; i--) {
    if (sortedUniques[i] < currentPrice) {
      support = sortedUniques[i];
      break;
    }
  }
  for (let i = 0; i < sortedUniques.length; i++) {
    if (sortedUniques[i] > currentPrice) {
      resistance = sortedUniques[i];
      break;
    }
  }

  return {
    support: support || Math.min(...prices),
    resistance: resistance === Infinity ? Math.max(...prices) : resistance,
  };
};

export const getChartData = ai.defineTool(
  {
    name: 'getChartData',
    description: `Retrieves and analyzes recent historical chart data (last 100 hours) for a given currency pair. It calculates key technical indicators like RSI and Moving Averages, and identifies recent support and resistance levels.`,
    inputSchema: z.object({
      pair: z.string().describe('The currency pair, e.g., "EURUSD"'),
    }),
    outputSchema: ChartDataSchema,
  },
  async (input) => {
    console.log('getChartData tool called with:', input.pair);
    const API_KEY = process.env.FOREXRATE_API_KEY;
    if (!API_KEY) {
      throw new Error(
        'FOREXRATE_API_KEY environment variable is not set.'
      );
    }
    const URL = `https://api.forexrateapi.com/v1/timeframe?api_key=${API_KEY}&base=${input.pair.substring(0,3)}&symbols=${input.pair.substring(3)}&start_date=2024-07-01&end_date=2024-07-20`;

    try {
      const response = await axios.get(URL);
      const rates = response.data.rates;
      if (!rates) {
        throw new Error(
          `No historical data found for ${input.pair} in the API response.`
        );
      }
      
      const prices = Object.values(rates).map((rate: any) => rate[input.pair.substring(3)]).reverse(); // API returns newest first

      if (prices.length < 50) {
        throw new Error('Not enough historical data to perform analysis.');
      }
      
      const currentPrice = prices[prices.length - 1];

      // Calculate indicators
      const rsi = calculateRSI(prices, 14);
      const sma20 = calculateSMA(prices.slice(-20), 20);
      const sma50 = calculateSMA(prices.slice(-50), 50);
      const {support, resistance} = findSupportResistance(prices);

      // Determine Trend
      let trend = 'Ranging';
      if (currentPrice > sma20 && sma20 > sma50) {
        trend = 'Uptrend';
      } else if (currentPrice < sma20 && sma20 < sma50) {
        trend = 'Downtrend';
      }

      // Create Summary
      const summary = `
      The market for ${input.pair} is currently in a ${trend}.
      - The current price is ${currentPrice.toFixed(5)}.
      - The 14-period RSI is ${rsi.toFixed(2)}.
      - The 20-period SMA is ${sma20.toFixed(5)}.
      - The 50-period SMA is ${sma50.toFixed(5)}.
      - The nearest significant support is at ${support.toFixed(5)}.
      - The nearest significant resistance is at ${resistance.toFixed(5)}.
      `.trim().replace(/\s+/g, ' ');


      return {
        summary,
        rsi,
        sma20,
        sma50,
        support,
        resistance,
      };

    } catch (error: any) {
      console.error(
        `Error fetching or processing chart data for ${input.pair}:`,
        error.message
      );
      throw new Error(
        `Failed to retrieve or analyze historical data for ${input.pair}. The external API might be down or the pair is invalid.`
      );
    }
  }
);
