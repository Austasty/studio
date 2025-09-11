'use client';

import {
  ArrowDown,
  ArrowUp,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { PairAnalysis } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NewsCard from './news-card';

type PairAnalysisCardProps = {
  analysis: PairAnalysis;
};

export default function PairAnalysisCard({ analysis }: PairAnalysisCardProps) {
  const isBuy = analysis.tradingSignal.summary
    .toLowerCase()
    .includes('buy');
  const isSell = analysis.tradingSignal.summary
    .toLowerCase()
    .includes('sell');

  const getSummaryVariant = () => {
    if (isBuy && analysis.tradingSignal.summary.toLowerCase().includes('strong')) {
      return 'bg-green-600 hover:bg-green-600/90';
    }
    if (isBuy) {
      return 'bg-green-500 hover:bg-green-500/90';
    }
    if (isSell && analysis.tradingSignal.summary.toLowerCase().includes('strong')) {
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
            <Badge className={getSummaryVariant()}>
              {isBuy && <TrendingUp className="w-4 h-4 mr-2" />}
              {isSell && <TrendingDown className="w-4 h-4 mr-2" />}
              {analysis.tradingSignal.summary}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-4 bg-secondary">
            <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
              <ArrowUp className="w-4 h-4 text-green-500" />
              <span>Take Profit</span>
            </div>
            <p className="text-xl font-bold">
              {analysis.tradingSignal.takeProfit}
            </p>
          </Card>
          <Card className="p-4 bg-secondary">
            <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
              <ArrowDown className="w-4 h-4 text-red-500" />
              <span>Stop Loss</span>
            </div>
            <p className="text-xl font-bold">
              {analysis.tradingSignal.stopLoss}
            </p>
          </Card>
          <Card className="p-4 bg-secondary">
            <p className="mb-1 text-sm text-muted-foreground">Support Zone</p>
            <p className="text-xl font-bold">
              {analysis.tradingSignal.supportZone}
            </p>
          </Card>
          <Card className="p-4 bg-secondary">
            <p className="mb-1 text-sm text-muted-foreground">
              Resistance Zone
            </p>
            <p className="text-xl font-bold">
              {analysis.tradingSignal.resistanceZone}
            </p>
          </Card>
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-4 text-lg font-semibold">
          Supporting News Events
        </h3>
        {analysis.newsItems.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {analysis.newsItems.map((item, index) => (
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
