'use server';

/**
 * @fileOverview Generates a trading signal for a given currency pair based on news items.
 *
 * - generateTradeSignal - A function that creates a trade signal.
 * - TradeSignalInput - The input type for the generateTradeSignal function.
 * - TradeSignalOutput - The return type for the generateTradeSignal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {TradingSignalSchema} from '@/lib/types';
import {getCurrentPrice} from '../tools/get-current-price';
import {getChartData} from '../tools/get-chart-data';

const TradeSignalInputSchema = z.object({
  pair: z.string(),
  strategy: z.string().optional(),
});

const TradeSignalOutputSchema = z.object({
  tradingSignal: TradingSignalSchema,
});

export type TradeSignalInput = z.infer<typeof TradeSignalInputSchema>;
export type TradeSignalOutput = z.infer<typeof TradeSignalOutputSchema>;

export async function generateTradeSignal(
  input: TradeSignalInput
): Promise<TradeSignalOutput> {
  return tradeSignalFlow(input);
}

const tradeSignalPrompt = ai.definePrompt({
  name: 'tradeSignalPrompt',
  input: {schema: TradeSignalInputSchema},
  output: {schema: TradeSignalOutputSchema},
  tools: [getCurrentPrice, getChartData],
  prompt: `You are an expert Forex trading analyst. Your goal is to generate a concrete, actionable trading signal for the currency pair {{{pair}}}.

Use the tools available to you to gather the necessary information.
- Use the 'getCurrentPrice' tool to get the live market price.
- If the user has provided a strategy, use it to guide your analysis. If the strategy mentions a timeframe or technical indicator, use the 'getChartData' tool to fetch the relevant historical data.

Your final output must be a valid JSON object containing a complete trading plan. This includes:
1. A clear summary of your recommendation (e.g., "Strong Buy", "Weak Sell", or "No Signal - Rules not met").
2. A specific Take Profit (TP) price.
3. A specific Stop Loss (SL) price.
4. A key Support Zone (as a price range, e.g., "1.0750 - 1.0780").
5. A key Resistance Zone (as a price range, e.g., "1.0900 - 1.0920").

CRITICAL: If the user's strategy rules are not met by the current market conditions, or if you cannot determine a clear signal, you MUST return "No Signal - Rules not met" as the summary and provide 0 for numerical values and "N/A" for string values. Do not invent a signal.
`,
});

const tradeSignalFlow = ai.defineFlow(
  {
    name: 'tradeSignalFlow',
    inputSchema: TradeSignalInputSchema,
    outputSchema: TradeSignalOutputSchema,
  },
  async input => {
    try {
      const {output} = await tradeSignalPrompt(input);
      if (!output) {
        throw new Error('The AI model returned an empty response.');
      }
      return output;
    } catch (e) {
        console.error(`[tradeSignalFlow] Failed to generate signal for ${input.pair}:`, e);
        // Re-throw a more generic error to be handled by the frontend.
        // The specific error (like schema validation) is logged on the server.
        throw new Error('The AI failed to generate a valid trading signal. This could be due to conflicting news, an un-tradable strategy, or a temporary model issue.');
    }
  }
);
