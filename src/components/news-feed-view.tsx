'use client';

import { useState, useEffect, useTransition } from 'react';
import { AlertCircle } from 'lucide-react';

import { getCuratedNewsFeed } from '@/ai/flows/curated-news-feed';
import type { NewsItem } from '@/lib/types';
import CurrencyFilter from '@/components/currency-filter';
import NewsCard from '@/components/news-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

export default function NewsFeedView() {
  const [selectedPairs, setSelectedPairs] = useState<string[]>(['EUR/USD', 'USD/JPY']);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    startTransition(async () => {
      setError(null);
      if (selectedPairs.length === 0) {
        setNews([]);
        return;
      }

      try {
        const result = await getCuratedNewsFeed({
          currencyPairs: selectedPairs.join(', '),
        });
        setNews(result.newsItems);
      } catch (e) {
        console.error(e);
        setError('Failed to fetch news feed. Please try again later.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load the news feed.',
        });
      }
    });
  }, [selectedPairs, toast]);

  return (
    <div className="space-y-8">
      <CurrencyFilter selectedPairs={selectedPairs} onChange={setSelectedPairs} />

      <div className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">
          High-Impact Events
        </h2>
        
        {isPending && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[125px] w-full rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isPending && error && (
          <Alert variant="destructive">
            <AlertCircle className="w-4 h-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {!isPending && !error && news.length === 0 && (
           <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertTitle>No Events Found</AlertTitle>
            <AlertDescription>
              There are no high-impact news events for the selected pairs at the moment.
            </AlertDescription>
          </Alert>
        )}
        
        {!isPending && !error && news.length > 0 && (
           <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item, index) => (
              <NewsCard key={`${item.title}-${index}`} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
