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
import {scrapeArticle} from './scrape-article-flow';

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

const CuratedNewsFeedOutputSchema = z.object({
  newsItems: z.array(NewsItemSchema),
});

export type CuratedNewsFeedOutput = z.infer<typeof CuratedNewsFeedOutputSchema>;
export type NewsItem = z.infer<typeof NewsItemSchema>;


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
    if (!output) {
      return {newsItems: []};
    }

    const scrapedItems = await Promise.allSettled(
      output.newsItems.map(async item => {
        try {
          const article = await scrapeArticle({url: item.url});
          return {
            ...item,
            content: article.content,
          };
        } catch (e) {
          console.error(`Failed to scrape ${item.url}`, e);
          // Return the item without content if scraping fails
          return {
            ...item,
            content: undefined,
          };
        }
      })
    );

    const newsItems = scrapedItems
      .map(result => (result.status === 'fulfilled' ? result.value : null))
      .filter((item): item is NewsItem => item !== null);

    return {newsItems};
  }
);
