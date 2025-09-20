'use server';
/**
 * @fileoverview A flow for generating forex trading signals.
 *
 * This file defines a Genkit flow that analyzes forex market data and a user-provided
 * strategy to generate a trading signal. It uses several tools to fetch real-time
 * and historical market data.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getChartData} from '../tools/get-chart-data';
import {getCurrentPrice} from '../tools/get-current-price';

// Define the schema for the input of the trade signal flow.
export const TradeSignalInputSchema = z.object({
  pair: z.string().describe('The currency pair to analyze (e.g., EURUSD).'),
  strategy: z
    .string()
    .optional()
    .describe('The user-defined trading strategy.'),
});
export type TradeSignalInput = z.infer<typeof TradeSignalInputSchema>;

// Define the schema for the output of the trade signal flow.
export const TradeSignalOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise trading signal: "Strong Buy", "Strong Sell", or "No Signal - Rules not met".'
    ),
  takeProfit: z.number().describe('The suggested take profit price level.'),
  stopLoss: z.number().describe('The suggested stop loss price level.'),
  supportZone: z.string().describe('The identified key support zone.'),
  resistanceZone: z.string().describe('The identified key resistance zone.'),
});
export type TradeSignal = z.infer<typeof TradeSignalOutputSchema>;

// Define the main prompt for the AI model.
const tradeSignalPrompt = ai.definePrompt({
  name: 'tradeSignalPrompt',
  input: {schema: TradeSignalInputSchema},
  output: {schema: TradeSignalOutputSchema},
  tools: [getCurrentPrice, getChartData],
  prompt: `
You are an expert forex trading analyst. Your task is to generate a trading signal based on the provided currency pair and user strategy.

**Mandatory Process**:
1.  **ALWAYS** use the \`getCurrentPrice\` tool to get the latest price for the pair.
2.  If the user has provided a strategy that requires historical data (e.g., trends, RSI, MAs, support/resistance), use the \`getChartData\` tool to obtain it.
3.  Synthesize all the gathered data (current price, historical data, and technical analysis from tools) with the user's trading strategy.
4.  Generate a clear signal based **strictly** on the rules of the user's strategy.

**CRITICAL RULES**:
*   If the user's strategy rules are not met by the current market conditions, or if you cannot determine a clear signal, you **MUST** return "No Signal - Rules not met" as the summary.
*   For a "No Signal" result, all numerical values (\`takeProfit\`, \`stopLoss\`) **MUST** be 0, and all string values (\`supportZone\`, \`resistanceZone\`) **MUST** be "N/A".
*   Do not invent a signal. Adherence to the strategy and these rules is paramount.
`,
});

// Define the Genkit flow for generating trade signals.
const tradeSignalFlow = ai.defineFlow(
  {
    name: 'tradeSignalFlow',
    inputSchema: TradeSignalInputSchema,
    outputSchema: TradeSignalOutputSchema,
  },
  async (input) => {
    try {
      const {output} = await tradeSignalPrompt(input);
      if (!output) {
        throw new Error('AI model returned null or invalid data.');
      }
      return output;
    } catch (error) {
      console.error('Error generating trade signal:', error);
      // Re-throw a more generic error to be handled by the frontend.
      // The specific error (like schema validation) is logged on the server.
      throw new Error(
        'The AI failed to generate a valid trading signal. This could be due to conflicting news, an un-tradable strategy, or a temporary model issue.'
      );
    }
  }
);

/**
 * An exported wrapper function that allows client-side components to securely call
 * the Genkit flow.
 * @param input The input data for the trade signal flow.
 * @returns The generated trading signal.
 */
export async function generateTradeSignal(
  input: TradeSignalInput
): Promise<TradeSignal> {
  return await tradeSignalFlow(input);
}
