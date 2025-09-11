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
import {generateTradeSignal} from './trade-signal-flow';
import { PairAnalysis, PairAnalysisSchema } from '@/lib/types';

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
  analysis: z.array(PairAnalysisSchema),
});

export type CuratedNewsFeedOutput = z.infer<typeof CuratedNewsFeedOutputSchema>;
export type NewsItem = z.infer<typeof NewsItemSchema>;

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
  Do not include any events from before today.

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
    const analysisResults = await Promise.allSettled(
      pairs.map(async pair => {
        const {output} = await curatedNewsFeedPrompt({pair});
        if (!output?.newsItems || output.newsItems.length === 0) {
          return null;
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

        const tradeSignal = await generateTradeSignal({pair, newsItems});

        return {
          pair,
          ...tradeSignal,
          newsItems,
        };
      })
    );

    const analysis = analysisResults
      .map(result => (result.status === 'fulfilled' ? result.value : null))
      .filter((item): item is PairAnalysis => item !== null);

    return {analysis};
  }
);
