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
import {getChartData} from '../tools/get-chart-data';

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
  tools: [getCurrentPrice, getChartData],
  prompt: `You are an expert Forex trading analyst and financial advisor. Your task is to provide a clear, actionable trading signal for the currency pair {{{pair}}} based on the provided news items and user strategy.

Your analysis MUST follow this sequence:

1.  **Get Live Price**: First, get the current market price for the pair using the getCurrentPrice tool. This is your baseline for entry.

2.  **Analyze User Strategy**: Review the user's provided trading strategy (EA logic):
    "{{{strategy}}}"
    - Identify if the strategy mentions any technical indicators (like RSI, MACD, Moving Averages), chart patterns, or specific timeframes (e.g., H1, H4, D1).
    - If a timeframe or technical analysis is mentioned, use the getChartData tool to fetch the relevant historical OHLC data for the pair and timeframe.

3.  **Synthesize Information**: Analyze the collective impact of the following news items in the context of the live price and the historical chart data (if you fetched it).
    {{#each newsItems}}
    - Title: {{{title}}}
      Summary: {{{summary}}}
      Impact: {{{impact}}}
    {{/each}}

4.  **Generate Signal**: Based on your complete analysis (News + Price + Chart Data + Strategy), generate a trading signal.
    - **CRITICAL**: You MUST strictly adhere to the user's strategy. If your analysis of the news and chart contradicts the user's rules, you MUST state that no signal can be generated that conforms to the provided rules. For example, if the user's rule is "only buy on RSI oversold" and the chart data doesn't show that, you cannot issue a buy signal.

Your final output must be a concrete trading plan including:
1.  A clear summary of your recommendation (e.g., "Strong Buy", "Weak Sell", or "No Signal - Rules not met").
2.  A specific Take Profit (TP) price.
3.  A specific Stop Loss (SL) price.
4.  A key Support Zone (as a price range).
5.  A key Resistance Zone (as a price range).

Do not be vague. Your analysis should be based on the likely market reaction to the news, confirmed by the technical context from the chart data and filtered by the user's strategy.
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
