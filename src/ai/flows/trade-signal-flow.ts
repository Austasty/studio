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
import {type NewsItem} from './curated-news-feed';
import {TradingSignalSchema} from '@/lib/types';
import {getCurrentPrice} from '../tools/get-current-price';

const NewsItemForSignalSchema = z.object({
  title: z.string(),
  summary: z.string(),
  impact: z.string(),
});

const TradeSignalInputSchema = z.object({
  pair: z.string(),
  newsItems: z.array(NewsItemForSignalSchema),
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
  tools: [getCurrentPrice],
  prompt: `You are an expert Forex trading analyst and financial advisor. Your task is to provide a clear, actionable trading signal for the currency pair {{{pair}}} based on the provided news items.

First, get the current market price for the pair using the getCurrentPrice tool.

Then, analyze the collective impact of the following news items:
{{#each newsItems}}
- Title: {{{title}}}
  Summary: {{{summary}}}
  Impact: {{{impact}}}
{{/each}}

{{#if strategy}}
Most importantly, you MUST strictly adhere to the user's provided trading strategy (EA logic):
"{{{strategy}}}"
If the news analysis contradicts the user's strategy, you must state that no signal can be generated that conforms to the provided rules.
{{/if}}

Based on your analysis of the news, the current price, and the user's strategy (if provided), generate a trading signal that includes:
1.  A clear summary of your recommendation (e.g., "Strong Buy", "Weak Sell", or "No Signal - Rules not met").
2.  A specific Take Profit (TP) price.
3.  A specific Stop Loss (SL) price.
4.  A key Support Zone (as a price range).
5.  A key Resistance Zone (as a price range).

You must provide a concrete trading plan. Do not be vague. Your analysis should be based on the likely market reaction to the news provided. Use the current price you fetched as the baseline for your entry point and calculations.
`,
});

const tradeSignalFlow = ai.defineFlow(
  {
    name: 'tradeSignalFlow',
    inputSchema: TradeSignalInputSchema,
    outputSchema: TradeSignalOutputSchema,
  },
  async input => {
    const {output} = await tradeSignalPrompt(input);
    if (!output) {
      throw new Error('Failed to generate trade signal.');
    }
    return output;
  }
);
