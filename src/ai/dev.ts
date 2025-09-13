import { config } from 'dotenv';
config();

import '@/ai/flows/curated-news-feed.ts';
import '@/ai/flows/scrape-article-flow.ts';
import '@/ai/flows/trade-signal-flow.ts';
import '@/ai/tools/get-current-price.ts';
import '@/ai/tools/get-chart-data.ts';
