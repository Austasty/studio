'use server';

/**
 * @fileOverview A flow for scraping the main content of a news article from a URL.
 *
 * - scrapeArticle - A function that takes a URL and returns the article content.
 * - ScrapeArticleInput - The input type for the scrapeArticle function.
 * - ScrapeArticleOutput - The return type for the scrapeArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScrapeArticleInputSchema = z.object({
  url: z.string().url().describe('The URL of the news article to scrape.'),
});

export type ScrapeArticleInput = z.infer<typeof ScrapeArticleInputSchema>;

const ScrapeArticleOutputSchema = z.object({
  content: z.string().describe('The full content of the news article in Markdown format.'),
});

export type ScrapeArticleOutput = z.infer<typeof ScrapeArticleOutputSchema>;

export async function scrapeArticle(
  input: ScrapeArticleInput
): Promise<ScrapeArticleOutput> {
  return scrapeArticleFlow(input);
}

const scrapeArticlePrompt = ai.definePrompt({
  name: 'scrapeArticlePrompt',
  input: {schema: ScrapeArticleInputSchema},
  output: {schema: ScrapeArticleOutputSchema},
  prompt: `You are an expert at extracting the main content from a news article URL.

  Given the URL: {{{url}}}, fetch the content of the page and extract the main article body.
  Return the content as clean Markdown. Exclude all navigation, ads, sidebars, and footers.
  Focus only on the headline and the body of the article text.`,
});

const scrapeArticleFlow = ai.defineFlow(
  {
    name: 'scrapeArticleFlow',
    inputSchema: ScrapeArticleInputSchema,
    outputSchema: ScrapeArticleOutputSchema,
  },
  async input => {
    const {output} = await scrapeArticlePrompt(input);
    if (!output) {
      return {content: ''};
    }
    return output;
  }
);
