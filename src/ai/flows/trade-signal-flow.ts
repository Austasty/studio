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
  prompt: `You are an expert Forex trading analyst. Your primary goal is to generate a concrete, actionable trading signal as a valid JSON object for the currency pair {{{pair}}}.

{{#if strategy}}
**User Strategy:** You MUST adhere to the following user-defined strategy:
"{{{strategy}}}"

If the user's strategy mentions a timeframe, technical indicators (like RSI, MA), or chart patterns, you MUST use the 'getChartData' tool to get a summary of the technical analysis.
{{/if}}

**Mandatory Process**:
1.  **ALWAYS** use the 'getCurrentPrice' tool to get the live market price.
2.  Based on the live price, technical analysis (if requested by strategy), and the user's strategy (if provided), synthesize a complete trading plan.
3.  Format your final output as a valid JSON object that strictly follows the required schema.

**Critical Rules**:
*   If you cannot determine a clear signal based on the available data and strategy, you **MUST** return "No Signal" as the summary.
*   For a "No Signal" result, all numerical values (\`takeProfit\`, \`stopLoss\`) **MUST** be 0, and all string values (\`supportZone\`, \`resistanceZone\`) **MUST** be "N/A".
*   Do not invent a signal if the rules are not met.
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
