'use client';

import { useState, useEffect, useTransition } from 'react';
import { AlertCircle, Bot, TrendingUp } from 'lucide-react';

import { getCuratedNewsFeed } from '@/ai/flows/curated-news-feed';
import type { PairNews } from '@/ai/flows/curated-news-feed';
import CurrencyFilter from '@/components/currency-filter';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import PairAnalysisCard from './pair-analysis-card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';

export default function NewsFeedView() {
  const [selectedPairs, setSelectedPairs] = useState<string[]>([
    'EUR/USD',
    'USD/JPY',
  ]);
  const [strategyInput, setStrategyInput] = useState('');
  const [appliedStrategy, setAppliedStrategy] = useState('');
  const [pairsNews, setPairsNews] = useState<PairNews[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isNewsPending, startNewsTransition] = useTransition();
  const [isStrategyApplying, startStrategyTransition] = useTransition();

  const { toast } = useToast();

  const handleFetchNews = (pairs: string[]) => {
    startNewsTransition(async () => {
      setError(null);
      if (pairs.length === 0) {
        setPairsNews([]);
        return;
      }

      try {
        const result = await getCuratedNewsFeed({
          currencyPairs: pairs.join(','),
        });
        setPairsNews(result.pairsNews);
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
  };

  const handleApplyStrategy = () => {
    startStrategyTransition(() => {
        setAppliedStrategy(strategyInput);
    });
  };

  useEffect(() => {
    handleFetchNews(selectedPairs);
  }, [selectedPairs]);

  return (
    <div className="space-y-8">
      <CurrencyFilter
        selectedPairs={selectedPairs}
        onChange={setSelectedPairs}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            <span>Customize with Your EA Strategy</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="strategy-input">
              Describe your trading rules or EA logic
            </Label>
            <Textarea
              id="strategy-input"
              placeholder="e.g., 'Only trade during the London session. Prefer trades with a risk/reward ratio of at least 1:2. Avoid trading during major news releases.'"
              value={strategyInput}
              onChange={e => setStrategyInput(e.target.value)}
              className="mt-2"
            />
          </div>
          <Button onClick={handleApplyStrategy} disabled={isStrategyApplying}>
            {isStrategyApplying ? 'Applying...' : 'Apply Strategy & Refresh'}
            </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <TrendingUp className="w-6 h-6 text-primary" />
          <span>Trading Signals & News</span>
        </h2>

        {isNewsPending && (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="w-1/4 h-8 mb-4" />
                <Skeleton className="w-full h-20" />
              </div>
            ))}
          </div>
        )}

        {!isNewsPending && error && (
          <Alert variant="destructive">
            <AlertCircle className="w-4 h-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!isNewsPending && !error && pairsNews.length === 0 && (
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertTitle>No News Found</AlertTitle>
            <AlertDescription>
              There is no relevant news for the selected pairs at the moment.
            </AlertDescription>
          </Alert>
        )}

        {!isNewsPending && !error && pairsNews.length > 0 && (
          <Accordion
            type="multiple"
            defaultValue={pairsNews.map(p => p.pair)}
            className="space-y-4"
          >
            {pairsNews.map(pairNews => (
              <AccordionItem
                key={pairNews.pair}
                value={pairNews.pair}
                className="border rounded-lg"
              >
                <AccordionTrigger className="p-4 text-xl font-bold hover:no-underline">
                  {pairNews.pair} Analysis
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                  <PairAnalysisCard
                    pairNews={pairNews}
                    strategy={appliedStrategy}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
}
