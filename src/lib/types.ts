import { z } from 'zod';
import {
  type NewsItem as NewsItemType,
} from '@/ai/flows/curated-news-feed';

export const TradingSignalSchema = z.object({
  summary: z
    .string()
    .describe(
      'Overall summary of the news impact for the pair. e.g., "Strong Sell", "Weak Buy", "No Signal - Rules not met".'
    ),
  takeProfit: z.number().describe('Suggested take profit price level. Should be 0 if there is no signal.'),
  stopLoss: z.number().describe('Suggested stop loss price level. Should be 0 if there is no signal.'),
  supportZone: z
    .string()
    .describe('Key support zone, e.g., "1.0750 - 1.0780". Should be "N/A" if there is no signal.'),
  resistanceZone: z
    .string()
    .describe('Key resistance zone, e.g., "1.0900 - 1.0920". Should be "N/A" if there is no signal.'),
});
