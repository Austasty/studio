'use client';

import { useState, useTransition } from 'react';
import { ArrowRight, Bell, LineChart, Loader2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { NewsItem } from '@/lib/types';
import { scrapeArticle } from '@/ai/flows/scrape-article-flow';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { IMPACT_CHART_DATA } from '@/lib/mock-data';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { ScrollArea } from './ui/scroll-area';

type NewsCardProps = {
  item: NewsItem;
};

const chartConfig = {
  value: {
    label: 'Price',
    color: 'hsl(var(--accent))',
  },
};

export default function NewsCard({ item }: NewsCardProps) {
  const { toast } = useToast();
  const [articleContent, setArticleContent] = useState('');
  const [isPending, startTransition] = useTransition();

  const getImpactVariant = (
    impact: string
  ): 'destructive' | 'primary' | 'accent' => {
    switch (impact.toLowerCase()) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'primary';
      case 'low':
      default:
        return 'accent';
    }
  };

  const handleSetAlert = () => {
    toast({
      title: 'Alert Set',
      description: `You will be notified about the "${item.title}" event.`,
    });
  };

  const handleFetchArticle = () => {
    startTransition(async () => {
      try {
        const result = await scrapeArticle({ url: item.url });
        setArticleContent(result.content);
      } catch (e) {
        console.error(e);
        setArticleContent('Failed to load article content.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load the article.',
        });
      }
    });
  };

  return (
    <Dialog>
      <Card className="flex flex-col h-full transition-all border-2 border-transparent hover:border-primary">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{item.title}</CardTitle>
            <Badge variant={getImpactVariant(item.impact)}>
              {item.impact}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          <CardDescription>{item.summary}</CardDescription>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="ghost" size="sm" onClick={handleSetAlert}>
            <Bell className="w-4 h-4 mr-2" />
            Set Alert
          </Button>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              Details <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </DialogTrigger>
        </CardFooter>
      </Card>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LineChart className="w-5 h-5 text-primary" />
            Impact Analysis: {item.title}
          </DialogTitle>
          <DialogDescription>{item.summary}</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <h4 className="font-semibold text-md">
            Simulated Price Impact (EUR/USD)
          </h4>
          <div className="w-full h-[200px]">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <AreaChart
                data={IMPACT_CHART_DATA}
                margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  domain={['dataMin - 0.0005', 'dataMax + 0.0005']}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => value.toFixed(4)}
                />
                <Tooltip
                  cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1 }}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  dataKey="value"
                  type="monotone"
                  fill="hsl(var(--accent) / 0.4)"
                  stroke="hsl(var(--accent))"
                  stackId="a"
                />
              </AreaChart>
            </ChartContainer>
          </div>
          <p className="text-sm text-muted-foreground">
            This chart shows a simulated price movement around a similar past
            event. Past performance is not indicative of future results.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="link"
                className="text-primary hover:text-primary/80"
                onClick={handleFetchArticle}
              >
                Read Full Article <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] h-[80vh]">
               <DialogHeader>
                  <DialogTitle>{item.title}</DialogTitle>
                  <DialogDescription>
                    Source: {new URL(item.url).hostname}
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-full pr-6 -mr-6">
                  <div className="prose prose-invert max-w-none">
                  {isPending ? (
                    <div className="flex items-center justify-center h-full">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div dangerouslySetInnerHTML={{ __html: articleContent.replace(/\n/g, '<br />') }} />
                  )}
                  </div>
                </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </DialogContent>
    </Dialog>
  );
}
