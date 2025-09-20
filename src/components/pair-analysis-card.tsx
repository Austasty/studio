'use client';
import {useState, useEffect} from 'react';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {
  TradeSignal,
  generateTradeSignal,
} from '@/ai/flows/trade-signal-flow';
import {Loader2} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Alert, AlertDescription, AlertTitle} from '@/components/ui/alert';
import {Terminal} from 'lucide-react';

interface PairAnalysisCardProps {
  pair: string;
  strategy: string;
}

const formatSignal = (signal: TradeSignal | null) => {
  if (!signal || signal.summary.startsWith('No Signal')) {
    return {
      title: 'No Signal',
      variant: 'secondary',
      details: 'Market conditions do not meet strategy rules.',
      stopLoss: 'N/A',
      takeProfit: 'N/A',
      support: 'N/A',
      resistance: 'N/A',
    };
  }

  const isBuy = signal.summary.toLowerCase().includes('buy');
  const isSell = signal.summary.toLowerCase().includes('sell');

  let title = 'Hold';
  let variant: 'default' | 'destructive' | 'secondary' = 'secondary';
  if (isBuy) {
    title = 'Strong Buy';
    variant = 'default';
  } else if (isSell) {
    title = 'Strong Sell';
    variant = 'destructive';
  }

  return {
    title,
    variant,
    details: signal.summary,
    stopLoss: signal.stopLoss,
    takeProfit: signal.takeProfit,
    support: signal.supportZone,
    resistance: signal.resistanceZone,
  };
};

export default function PairAnalysisCard({
  pair,
  strategy,
}: PairAnalysisCardProps) {
  const [signal, setSignal] = useState<TradeSignal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSignal = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await generateTradeSignal({pair, strategy});
        setSignal(result);
      } catch (e: any) {
        setError(
          'Failed to generate trading signal. The AI model may be temporarily unavailable or the strategy is un-tradable. Please try again later.'
        );
        setSignal(null);
      } finally {
        setLoading(false);
      }
    };

    getSignal();
  }, [pair, strategy]);

  const formattedSignal = formatSignal(signal);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">AI Trade Signal</CardTitle>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          <Badge variant={formattedSignal.variant as any}>
            {formattedSignal.title}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {formattedSignal.details}
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium">Support Zone</p>
              <p className="text-muted-foreground">{formattedSignal.support}</p>
            </div>
            <div>
              <p className="font-medium">Resistance Zone</p>
              <p className="text-muted-foreground">
                {formattedSignal.resistance}
              </p>
            </div>
            <div>
              <p className="font-medium text-green-500">Take Profit</p>
              <p className="text-muted-foreground">
                {formattedSignal.takeProfit}
              </p>
            </div>
            <div>
              <p className="font-medium text-red-500">Stop Loss</p>
              <p className="text-muted-foreground">{formattedSignal.stopLoss}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
