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

Your primary goal is to create a valid JSON output for the trading signal.

1.  **Analyze the User's Strategy**: If the user has provided a strategy, use it to guide your analysis. The strategy is the most important instruction.
2.  **Gather Data**:
    *   Use the 'getCurrentPrice' tool to get the live market price. This is mandatory.
    *   If the user's strategy mentions a timeframe, technical indicators (like RSI, MA), or chart patterns, use the 'getChartData' tool to get a summary of the technical analysis for that timeframe.
3.  **Synthesize and Decide**: Based on the live price, the technical analysis summary, and the user's strategy, create a complete trading plan.
4.  **Format Output**: Your final output **MUST** be a valid JSON object matching the required schema.

**CRITICAL RULES**:
*   If the user's strategy rules are not met by the current market conditions, or if you cannot determine a clear signal, you **MUST** return "No Signal - Rules not met" as the summary.
*   For a "No Signal" result, all numerical values (\`takeProfit\`, \`stopLoss\`) **MUST** be 0, and all string values (\`supportZone\`, \`resistanceZone\`) **MUST** be "N/A".
*   Do not invent a signal. Adherence to the strategy and these rules is paramount.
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
      console.error(
        `[tradeSignalFlow] Failed to generate signal for ${input.pair}:`,
        e
      );
      // Re-throw a more generic error to be handled by the frontend.
      // The specific error (like schema validation) is logged on the server.
      throw new Error(
        'The AI failed to generate a valid trading signal. This could be due to conflicting news, an un-tradable strategy, or a temporary model issue.'
      );
    }
  }
);
