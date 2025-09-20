'use client';

import Image from 'next/image';
import type { Match } from '@/lib/mock-data';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

type MatchCardProps = {
  match: Match;
};

const MatchStatus = ({ status }: { status: Match['status'] }) => {
  if (status.type === 'inprogress') {
    return <span className="text-sm font-bold text-primary">{status.minute}'</span>;
  }
  if (status.type === 'halftime') {
    return <span className="text-sm font-bold text-primary">HT</span>;
  }
  if (status.type === 'finished') {
    return <span className="text-sm font-medium text-muted-foreground">FT</span>;
  }
  if (status.type === 'notstarted') {
    return <span className="text-sm font-medium text-muted-foreground">{status.startTime}</span>;
  }
  return null;
};

export default function MatchCard({ match }: MatchCardProps) {
  return (
    <Card className="transition-all hover:shadow-lg hover:shadow-primary/10">
      <CardHeader className="p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{match.league}</span>
          <MatchStatus status={match.status} />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 w-full">
            <Image
              src={match.homeTeam.logo}
              alt={match.homeTeam.name}
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span className="font-medium flex-grow">{match.homeTeam.name}</span>
          </div>
          <span className="font-bold text-lg">{match.status.type !== 'notstarted' ? match.score.home : '-'}</span>
        </div>
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3 w-full">
             <Image
              src={match.awayTeam.logo}
              alt={match.awayTeam.name}
              width={24}
              height={24}
              className="w-6 h-6"
            />
            <span className="font-medium flex-grow">{match.awayTeam.name}</span>
          </div>
          <span className="font-bold text-lg">{match.status.type !== 'notstarted' ? match.score.away : '-'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
