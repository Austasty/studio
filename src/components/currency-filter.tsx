'use client';

import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Filter } from 'lucide-react';

const CURRENCY_PAIRS = [
  'AUD/CAD',
  'AUD/CHF',
  'AUD/JPY',
  'AUD/NZD',
  'AUD/USD',
  'CAD/CHF',
  'CAD/JPY',
  'CHF/JPY',
  'EUR/AUD',
  'EUR/CAD',
  'EUR/CHF',
  'EUR/GBP',
  'EUR/JPY',
  'EUR/NZD',
  'EUR/USD',
  'GBP/AUD',
  'GBP/CAD',
  'GBP/CHF',
  'GBP/JPY',
  'GBP/NZD',
  'GBP/USD',
  'NZD/CAD',
  'NZD/CHF',
  'NZD/JPY',
  'NZD/USD',
  'USD/CAD',
  'USD/CHF',
  'USD/JPY',
];

type CurrencyFilterProps = {
  selectedPairs: string[];
  onChange: (selected: string[]) => void;
};

export default function CurrencyFilter({
  selectedPairs,
  onChange,
}: CurrencyFilterProps) {
  const handleCheckedChange = (pair: string, checked: boolean | 'indeterminate') => {
    if (checked) {
      onChange([...selectedPairs, pair]);
    } else {
      onChange(selectedPairs.filter((p) => p !== pair));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <span>Filter by Currency Pair</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
        {CURRENCY_PAIRS.map((pair) => (
          <div key={pair} className="flex items-center space-x-2">
            <Checkbox
              id={pair}
              checked={selectedPairs.includes(pair)}
              onCheckedChange={(checked) => handleCheckedChange(pair, checked)}
            />
            <Label
              htmlFor={pair}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {pair}
            </Label>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
