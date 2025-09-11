export const HISTORICAL_EVENTS = [
  {
    pair: 'EUR/USD',
    event: 'ECB Press Conference',
    date: '2023-10-26',
    impact: 'high',
    outcome: 'Dovish tone led to a 1.2% drop in EUR/USD within 24 hours.',
  },
  {
    pair: 'USD/JPY',
    event: 'US Non-Farm Payroll',
    date: '2023-10-06',
    impact: 'high',
    outcome: 'Stronger than expected job numbers pushed USD/JPY up by 0.8%.',
  },
  {
    pair: 'GBP/USD',
    event: 'BOE Interest Rate Decision',
    date: '2023-09-21',
    impact: 'high',
    outcome: 'Rate hold surprised markets, causing a 1.5% slide for GBP.',
  },
  {
    pair: 'AUD/USD',
    event: 'RBA Rate Statement',
    date: '2023-11-07',
    impact: 'medium',
    outcome: 'Hawkish hold led to a brief 0.5% rally in AUD/USD.',
  },
  {
    pair: 'EUR/USD',
    event: 'German IFO Business Climate',
    date: '2023-10-25',
    impact: 'low',
    outcome: 'Slightly below forecast, minimal impact observed.',
  },
  {
    pair: 'USD/CAD',
    event: 'Canada CPI',
    date: '2023-10-17',
    impact: 'medium',
    outcome: 'Higher inflation data strengthened CAD, dropping USD/CAD by 0.6%.',
  },
];

export const IMPACT_CHART_DATA = [
  { time: 'T-60', value: 1.085 },
  { time: 'T-30', value: 1.0852 },
  { time: 'T-5', value: 1.0845 },
  { time: 'Event', value: 1.0855 },
  { time: 'T+5', value: 1.0895 },
  { time: 'T+30', value: 1.091 },
  { time: 'T+60', value: 1.0905 },
];
