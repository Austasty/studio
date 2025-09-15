'use client';
import { useTransition, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Loader2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

import type { PairNews } from '@/ai/flows/curated-news-feed';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NewsCard from './news-card';
import {
  generateTradeSignal,
  type TradeSignalOutput,
} from '@/ai/flows/trade-signal-flow';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type PairAnalysisCardProps = {
  pairNews: PairNews;
  strategy?: string;
};

export default function PairAnalysisCard({
  pairNews,
  strategy,
}: PairAnalysisCardProps) {
  const [signal, setSignal] = useState<TradeSignalOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      setError(null);
      setSignal(null);
      try {
        const result = await generateTradeSignal({
          pair: pairNews.pair,
          newsItems: pairNews.newsItems,
          strategy: strategy || undefined,
        });
        setSignal(result);
      } catch (e) {
        console.error('Failed to generate signal:', e);
        if (e instanceof Error) {
            if (e.message.includes('503') || e.message.includes('overloaded')) {
                 setError('The AI model is currently overloaded. Please try again in a few moments.');
            } else {
                setError(e.message);
            }
        }
         else {
            setError('An unknown error occurred while generating the trading signal.');
        }
      }
    });
  }, [pairNews, strategy]);

  const tradingSignal = signal?.tradingSignal;

  const isBuy = tradingSignal?.summary.toLowerCase().includes('buy');
  const isSell = tradingSignal?.summary.toLowerCase().includes('sell');

  const getSummaryVariant = () => {
    if (!tradingSignal) return 'bg-secondary';
    if (isBuy && tradingSignal.summary.toLowerCase().includes('strong')) {
      return 'bg-green-600 hover:bg-green-600/90';
    }
    if (isBuy) {
      return 'bg-green-500 hover:bg-green-500/90';
    }
    if (isSell && tradingSignal.summary.toLowerCase().includes('strong')) {
      return 'bg-red-600 hover:bg-red-600/90';
    }
    if (isSell) {
      return 'bg-red-500 hover:bg-red-500/90';
    }
    return 'bg-secondary';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Trading Signal</span>
            {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
            {tradingSignal && !isPending && (
              <Badge className={getSummaryVariant()}>
                {isBuy && <TrendingUp className="w-4 h-4 mr-2" />}
                {isSell && <TrendingDown className="w-4 h-4 mr-2" />}
                {tradingSignal.summary}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {isPending &&
            [...Array(4)].map((_, i) => (
              <Skeleton key={i} className="w-full h-24" />
            ))}
          {error && !isPending && (
             <Alert variant="destructive" className="col-span-full">
                <AlertTriangle className="w-4 h-4" />
                <AlertTitle>Signal Generation Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {tradingSignal && !isPending && !error && (
            <>
              <Card className="p-4 bg-secondary">
                <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
                  <ArrowUp className="w-4 h-4 text-green-500" />
                  <span>Take Profit</span>
                </div>
                <p className="text-xl font-bold">{tradingSignal.takeProfit}</p>
              </Card>
              <Card className="p-4 bg-secondary">
                <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
                  <ArrowDown className="w-4 h-4 text-red-500" />
                  <span>Stop Loss</span>
                </div>
                <p className="text-xl font-bold">{tradingSignal.stopLoss}</p>
              </Card>
              <Card className="p-4 bg-secondary">
                <p className="mb-1 text-sm text-muted-foreground">
                  Support Zone
                </p>
                <p className="text-xl font-bold">{tradingSignal.supportZone}</p>
              </Card>
              <Card className="p-4 bg-secondary">
                <p className="mb-1 text-muted-foreground text-sm">
                  Resistance Zone
                </p>
                <p className="text-xl font-bold">
                  {tradingSignal.resistanceZone}
                </p>
              </Card>
            </>
          )}
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-4 text-lg font-semibold">Supporting News Events</h3>
        {pairNews.newsItems.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pairNews.newsItems.map((item, index) => (
              <NewsCard key={`${item.title}-${index}`} item={item} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No specific news items drove this signal.
          </p>
        )}
      </div>
    </div>
  );
}
