import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { HISTORICAL_EVENTS } from '@/lib/mock-data';
import { History } from 'lucide-react';

export default function HistoricalDataView() {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5"/>
            <span>Past Event Impact</span>
        </CardTitle>
        <CardDescription>
          A log of significant past economic events and their observed market
          impact.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Pair</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Impact</TableHead>
              <TableHead className="text-right">Observed Outcome</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {HISTORICAL_EVENTS.map((event, index) => (
              <TableRow key={index}>
                <TableCell className="font-medium">{event.event}</TableCell>
                <TableCell>{event.pair}</TableCell>
                <TableCell>{event.date}</TableCell>
                <TableCell>
                  <Badge variant={getImpactVariant(event.impact)} className="capitalize">
                    {event.impact}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{event.outcome}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
