import { type CuratedNewsFeedOutput } from '@/ai/flows/curated-news-feed';

export type NewsItem = CuratedNewsFeedOutput['newsItems'][number];
