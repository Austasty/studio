'use server';

/**
 * @fileOverview A tool to get and process historical OHLC data for a currency pair.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the structure for a single candle
const CandleSchema = z.object({
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
});
type Candle = z.infer<typeof CandleSchema>;

// Define the structure for the API response
const ForexApiTimeframeResponseSchema = z.object({
  success: z.boolean(),
  base: z.string(),
  rates: z.record(z.string(), CandleSchema),
  error: z.object({info: z.string()}).optional(),
});

export const getChartData = ai.defineTool(
  {
    name: 'getChartData',
    description:
      'Get and analyze historical Open, High, Low, Close (OHLC) data for a given currency pair and timeframe. This tool returns a summary of key technical indicators and price levels.',
    inputSchema: z.object({
      pair: z.string().describe('The currency pair, e.g., EUR/USD'),
      timeframe: z
        .string()
        .describe(
          'The chart timeframe, e.g., M1, M5, M15, M30, H1, H4, D1, W1, MN'
        ),
    }),
    outputSchema: z.string().describe('A summary of technical analysis including trend, RSI, moving averages, support, and resistance.'),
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

    const url = `https://api.forexrateapi.com/v1/timeframe?api_key=${apiKey}&base=${base}&currencies=${quote}&resolution=${timeframe}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
          `API request failed with status ${response.status}: ${errorBody}`
        );
      }
      const rawData = await response.json();
      const data = ForexApiTimeframeResponseSchema.parse(rawData);


      if (!data.success) {
        throw new Error(
          `API returned an error: ${data.error?.info || 'Unknown error'}`
        );
      }
      
      const rates = data.rates;
      const candles = Object.values(rates);

      if (!candles || candles.length < 20) { // Need enough data for calculations
        return `Not enough historical chart data could be found for ${pair} on the ${timeframe} timeframe to perform analysis.`;
      }

      // Perform calculations
      const closePrices = candles.map(c => c.close);
      const rsi = calculateRSI(closePrices);
      const sma20 = calculateSMA(closePrices, 20);
      const sma50 = calculateSMA(closePrices, 50);
      const sma100 = calculateSMA(closePrices, 100);
      const { support, resistance } = findSupportResistance(candles);
      const currentPrice = closePrices[closePrices.length - 1];
      const trend = currentPrice > sma50 ? 'Uptrend' : 'Downtrend';


      // Format a concise summary string for the AI
      return `
        Technical Analysis Summary for ${pair} (${timeframe}):
        - Current Trend: ${trend} (Price is ${currentPrice > sma50 ? 'above' : 'below'} 50-SMA)
        - RSI(14): ${rsi.toFixed(2)}
        - 20-SMA: ${sma20.toFixed(4)}
        - 50-SMA: ${sma50.toFixed(4)}
        - 100-SMA: ${sma100.toFixed(4)}
        - Recent Support: ${support.toFixed(4)}
        - Recent Resistance: ${resistance.toFixed(4)}
      `;

    } catch (error) {
      console.error(`Failed to fetch or process chart data for ${pair} (${timeframe}):`, error);
      return `Failed to perform technical analysis. Error: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
);


// --- Technical Indicator Helper Functions ---

function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return 0;
  const slice = prices.slice(-period);
  const sum = slice.reduce((acc, val) => acc + val, 0);
  return sum / period;
}

function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length <= period) return 50; // Default to neutral if not enough data
  
  let gains = 0;
  let losses = 0;

  for (let i = 1; i < prices.length; i++) {
    const diff = prices[i] - prices[i-1];
    if (diff > 0) {
      gains += diff;
    } else {
      losses -= diff;
    }
  }

  const avgGain = gains / prices.length;
  const avgLoss = losses / prices.length;

  if (avgLoss === 0) return 100; // All gains

  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}


function findSupportResistance(candles: Candle[], lookback: number = 20): { support: number, resistance: number } {
  const recentCandles = candles.slice(-lookback);
  let highestHigh = 0;
  let lowestLow = Infinity;

  for (const candle of recentCandles) {
    if (candle.high > highestHigh) {
      highestHigh = candle.high;
    }
    if (candle.low < lowestLow) {
      lowestLow = candle.low;
    }
  }

  return { support: lowestLow, resistance: highestHigh };
}
