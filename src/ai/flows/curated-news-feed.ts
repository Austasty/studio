// src/ai/flows/curated-news-feed.ts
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

const CuratedNewsFeedOutputSchema = z.object({
  newsItems: z.array(
    z.object({
      title: z.string().describe('The title of the news item.'),
      url: z.string().url().describe('The URL of the news item.'),
      summary: z.string().describe('A brief summary of the news item.'),
      impact: z
        .string()
        .describe(
          'The potential impact of the news item on the specified currency pairs (high, medium, low).'
        ),
    })
  ),
});

export type CuratedNewsFeedOutput = z.infer<typeof CuratedNewsFeedOutputSchema>;

export async function getCuratedNewsFeed(input: CuratedNewsFeedInput): Promise<CuratedNewsFeedOutput> {
  return curatedNewsFeedFlow(input);
}

const curatedNewsFeedPrompt = ai.definePrompt({
  name: 'curatedNewsFeedPrompt',
  input: {schema: CuratedNewsFeedInputSchema},
  output: {schema: CuratedNewsFeedOutputSchema},
  prompt: `You are a financial news curator specializing in Forex news.

  Provide a curated feed of top-tier economic news events directly affecting the following currency pairs: {{{currencyPairs}}}.
  Only include the most relevant news items. For each item, provide a title, URL, summary, and its potential impact (high, medium, low) on the specified currency pairs.
  Do not include any events from before today.

  The response should be formatted as a JSON array of news items:
  {
    "newsItems": [
      {
        "title": "News Title",
        "url": "https://example.com/news-article",
        "summary": "Brief summary of the news item.",
        "impact": "high|medium|low"
      }
    ]
  }`,
});

const curatedNewsFeedFlow = ai.defineFlow(
  {
    name: 'curatedNewsFeedFlow',
    inputSchema: CuratedNewsFeedInputSchema,
    outputSchema: CuratedNewsFeedOutputSchema,
  },
  async input => {
    const {output} = await curatedNewsFeedPrompt(input);
    return output!;
  }
);
