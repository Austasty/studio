import { z } from 'zod';
import {
  type NewsItem as NewsItemType,
} from '@/ai/flows/curated-news-feed';

export const TradingSignalSchema = z.object({
  summary: z
    .string()
    .describe(
      'Overall summary of the news impact for the pair. e.g., "Strong Sell", "Weak Buy".'
    ),
  takeProfit: z.number().describe('Suggested take profit price level.'),
  stopLoss: z.number().describe('Suggested stop loss price level.'),
  supportZone: z
    .string()
    .describe('Key support zone, e.g., "1.0750 - 1.0780".'),
  resistanceZone: z
    .string()
    .describe('Key resistance zone, e.g., "1.0900 - 1.0920".'),
});

export const PairAnalysisSchema = z.object({
  pair: z.string(),
  tradingSignal: TradingSignalSchema,
  newsItems: z.array(z.object({
    title: z.string(),
    url: z.string(),
    summary: z.string(),
    impact: z.string(),
    content: z.string().optional(),
  })),
});

export type NewsItem = NewsItemType;
export type PairAnalysis = z.infer<typeof PairAnalysisSchema>;
