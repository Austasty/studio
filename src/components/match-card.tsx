'use client';

import type { Match } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

interface MatchCardProps {
  match: Match;
}

const TeamDisplay = ({ name, logoUrl }: { name: string; logoUrl: string }) => (
  <div className="flex items-center gap-3">
    <Avatar className="h-6 w-6">
      <Image src={logoUrl} alt={`${name} logo`} width={24} height={24} />
      <AvatarFallback>{name.substring(0, 2)}</AvatarFallback>
    </Avatar>
    <span className="font-medium">{name}</span>
  </div>
);

export default function MatchCard({ match }: MatchCardProps) {
  const isLive = match.status.type === 'live';

  return (
    <Card className="w-full transition-shadow hover:shadow-md">
      <CardContent className="p-4">
        <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>{match.league}</span>
          <Badge
            variant={isLive ? 'destructive' : 'secondary'}
            className={isLive ? 'animate-pulse' : ''}
          >
            {match.status.display}
          </Badge>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <TeamDisplay name={match.homeTeam.name} logoUrl={match.homeTeam.logoUrl} />
            <span className="font-bold">{match.score.home}</span>
          </div>
          <div className="flex items-center justify-between">
            <TeamDisplay name={match.awayTeam.name} logoUrl={match.awayTeam.logoUrl} />
            <span className="font-bold">{match.score.away}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
