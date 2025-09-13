'use client';

import { useState, useEffect, useTransition } from 'react';
import { AlertCircle, Bot, TrendingUp } from 'lucide-react';

import { getCuratedNewsFeed } from '@/ai/flows/curated-news-feed';
import type { PairAnalysis } from '@/lib/types';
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
  const [strategy, setStrategy] = useState('');
  const [analysis, setAnalysis] = useState<PairAnalysis[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleFetchData = () => {
    startTransition(async () => {
      setError(null);
      if (selectedPairs.length === 0) {
        setAnalysis([]);
        return;
      }

      try {
        const result = await getCuratedNewsFeed({
          currencyPairs: selectedPairs.join(', '),
          strategy: strategy || undefined,
        });
        setAnalysis(result.analysis);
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

  useEffect(() => {
    // Initial fetch without strategy
    handleFetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPairs]); // Only refetch when pairs change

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
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              className="mt-2"
            />
          </div>
          <Button onClick={handleFetchData} disabled={isPending}>
            {isPending ? 'Applying...' : 'Apply Strategy & Refresh'}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <TrendingUp className="w-6 h-6 text-primary" />
          <span>Trading Signals & News</span>
        </h2>

        {isPending && (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg">
                <Skeleton className="h-8 w-1/4 mb-4" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </div>
                <Skeleton className="h-8 w-full mt-6" />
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

        {!isPending && !error && analysis.length === 0 && (
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertTitle>No Signals Found</AlertTitle>
            <AlertDescription>
              There are no actionable trading signals for the selected pairs and strategy at
              the moment.
            </AlertDescription>
          </Alert>
        )}

        {!isPending && !error && analysis.length > 0 && (
          <Accordion
            type="multiple"
            defaultValue={analysis.map(a => a.pair)}
            className="space-y-4"
          >
            {analysis.map(pairAnalysis => (
              <AccordionItem
                key={pairAnalysis.pair}
                value={pairAnalysis.pair}
                className="border rounded-lg"
              >
                <AccordionTrigger className="p-4 text-xl font-bold hover:no-underline">
                  {pairAnalysis.pair} Analysis
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                  <PairAnalysisCard analysis={pairAnalysis} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
}
