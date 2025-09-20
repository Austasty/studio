'use client';
import {useState, useTransition} from 'react';
import {useDebounce} from '@/hooks/use-debounce';
import PairAnalysisCard from '@/components/pair-analysis-card';
import {Textarea} from './ui/textarea';
import {Label} from './ui/label';

interface NewsFeedViewProps {
  pair: string;
}

const defaultStrategy = `
As a professional forex trading expert advisor, your primary goal is to analyze the market for a specific currency pair and generate a clear, actionable trading signal: "Strong Buy", "Strong Sell", or "No Signal".

Here is my strategy:

1.  **Price Action Analysis**:
    *   If the current price is in a clear uptrend (higher highs and higher lows) on the 1-hour chart, consider it a bullish signal.
    *   If the current price is in a clear downtrend (lower highs and lower lows) on the 1-hour chart, consider it a bearish signal.
    *   If the price is consolidating in a range, wait for a breakout before generating a signal.

2.  **Candlestick Patterns**:
    *   Look for strong bullish candlestick patterns (e.g., Bullish Engulfing, Hammer) at key support levels for a "Strong Buy" signal.
    *   Look for strong bearish candlestick patterns (e.g., Bearish Engulfing, Shooting Star) at key resistance levels for a "Strong Sell" signal.

3.  **Confluence**:
    *   A "Strong Buy" signal requires at least two bullish factors to align.
    *   A "Strong Sell" signal requires at least two bearish factors to align.
    *   If there are conflicting signals or not enough confluence, return "No Signal".

Based on this strategy, provide a signal and define the Take Profit and Stop Loss levels.
`.trim();

export default function NewsFeedView({pair}: NewsFeedViewProps) {
  const [strategy, setStrategy] = useState(defaultStrategy);
  const debouncedStrategy = useDebounce(strategy, 1000);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <PairAnalysisCard pair={pair} strategy={debouncedStrategy} />
      </div>
      <div className="space-y-4">
        <div className="grid w-full gap-1.5">
          <Label htmlFor="strategy">Customize with Your EA Strategy</Label>
          <Textarea
            id="strategy"
            placeholder="Describe your trading strategy here..."
            className="min-h-[200px] lg:min-h-[300px]"
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            The AI will use this strategy to generate the trade signal. Updates
            happen automatically as you type.
          </p>
        </div>
      </div>
    </div>
  );
}
