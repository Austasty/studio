'use server';

/**
 * @fileOverview Provides a curated news feed of top-tier economic events directly affecting specific currency pairs.
 *
 * - getCuratedNewsFeed - A function that retrieves a curated news feed based on specified currency pairs.
 * - CuratedNewsFeedInput - The input type for the getCuratedNewsFeed function.
 * - CuratedNewsFeedOutput - The return type for the getCuratedNewsFeed function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CuratedNewsFeedInputSchema = z.object({
  currencyPairs: z
    .string()
    .describe('The currency pairs to filter news for, e.g., EUR/USD, GBP/JPY.'),
});

export type CuratedNewsFeedInput = z.infer<typeof CuratedNewsFeedInputSchema>;

const NewsItemSchema = z.object({
  title: z.string().describe('The title of the news item.'),
  url: z.string().url().describe('The URL of the news item.'),
  summary: z.string().describe('A brief summary of the news item.'),
  impact: z
    .string()
    .describe(
      'The potential impact of the news item on the specified currency pairs (high, medium, low).'
    ),
  content: z.string().optional().describe('The full content of the article.'),
});

const PairNewsSchema = z.object({
  pair: z.string(),
  newsItems: z.array(NewsItemSchema),
});

const CuratedNewsFeedOutputSchema = z.object({
  pairsNews: z.array(PairNewsSchema),
});

export type CuratedNewsFeedOutput = z.infer<typeof CuratedNewsFeedOutputSchema>;
export type NewsItem = z.infer<typeof NewsItemSchema>;
export type PairNews = z.infer<typeof PairNewsSchema>;

export async function getCuratedNewsFeed(
  input: CuratedNewsFeedInput
): Promise<CuratedNewsFeedOutput> {
  return curatedNewsFeedFlow(input);
}

const curatedNewsFeedPrompt = ai.definePrompt({
  name: 'curatedNewsFeedPrompt',
  input: {schema: z.object({pair: z.string()})},
  output: {schema: z.object({newsItems: z.array(NewsItemSchema)})},
  prompt: `You are an expert Forex trading analyst. Your task is to provide a highly curated feed of economic news events that present actionable trading opportunities for the following currency pair: {{{pair}}}.

  Focus exclusively on news that is known to cause significant market volatility and is directly relevant to a trader's decision-making process. Filter out noise and minor events.
  For each event, classify its potential impact as high, medium, or low based on its potential to move the market. Provide a title, URL, a concise summary, and the impact classification.

  IMPORTANT: Do not include any events from before today. If today is a weekend (Saturday or Sunday), you MUST find the most important news events for the upcoming week. Do not return an empty list on a weekend; find future events.

  The response should be formatted as a JSON array of news items.
  `,
});

const curatedNewsFeedFlow = ai.defineFlow(
  {
    name: 'curatedNewsFeedFlow',
    inputSchema: CuratedNewsFeedInputSchema,
    outputSchema: CuratedNewsFeedOutputSchema,
  },
  async input => {
    const pairs = input.currencyPairs.split(',').map(p => p.trim());
    const newsResults = await Promise.allSettled(
      pairs.map(async pair => {
        const {output} = await curatedNewsFeedPrompt({pair});
        const newsItems = output?.newsItems || [];
        return {
          pair,
          newsItems,
        };
      })
    );

    const pairsNews = newsResults
      .map(result => (result.status === 'fulfilled' ? result.value : null))
      .filter((item): item is PairNews => item !== null);

    return {pairsNews};
  }
);
