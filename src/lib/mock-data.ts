export type MatchStatus =
  | { type: 'notstarted'; startTime: string }
  | { type: 'inprogress'; minute: number }
  | { type: 'halftime' }
  | { type: 'finished' };

export type Match = {
  id: number;
  homeTeam: { name: string; logo: string };
  awayTeam: { name: string; logo: string };
  score: { home: number; away: number };
  status: MatchStatus;
  league: string;
};

export const MATCHES: Match[] = [
  {
    id: 1,
    homeTeam: { name: 'Manchester United', logo: 'https://picsum.photos/seed/manutd/40/40' },
    awayTeam: { name: 'Chelsea', logo: 'https://picsum.photos/seed/chelsea/40/40' },
    score: { home: 1, away: 0 },
    status: { type: 'inprogress', minute: 78 },
    league: 'Premier League',
  },
  {
    id: 2,
    homeTeam: { name: 'Liverpool', logo: 'https://picsum.photos/seed/liverpool/40/40' },
    awayTeam: { name: 'Arsenal', logo: 'https://picsum.photos/seed/arsenal/40/40' },
    score: { home: 1, away: 1 },
    status: { type: 'halftime' },
    league: 'Premier League',
  },
    {
    id: 3,
    homeTeam: { name: 'Real Madrid', logo: 'https://picsum.photos/seed/realmadrid/40/40' },
    awayTeam: { name: 'Barcelona', logo: 'https://picsum.photos/seed/barcelona/40/40' },
    score: { home: 2, away: 2 },
    status: { type: 'finished' },
    league: 'La Liga',
  },
    {
    id: 4,
    homeTeam: { name: 'Bayern Munich', logo: 'https://picsum.photos/seed/bayern/40/40' },
    awayTeam: { name: 'Borussia Dortmund', logo: 'https://picsum.photos/seed/dortmund/40/40' },
    score: { home: 4, away: 2 },
    status: { type: 'finished' },
    league: 'Bundesliga',
  },
   {
    id: 5,
    homeTeam: { name: 'Juventus', logo: 'https://picsum.photos/seed/juventus/40/40' },
    awayTeam: { name: 'Inter Milan', logo: 'https://picsum.photos/seed/inter/40/40' },
    score: { home: 0, away: 0 },
    status: { type: 'notstarted', startTime: '20:45' },
    league: 'Serie A',
  },
   {
    id: 6,
    homeTeam: { name: 'PSG', logo: 'https://picsum.photos/seed/psg/40/40' },
    awayTeam: { name: 'AS Monaco', logo: 'https://picsum.photos/seed/monaco/40/40' },
    score: { home: 0, away: 0 },
    status: { type: 'notstarted', startTime: '21:00' },
    league: 'Ligue 1',
  },
   {
    id: 7,
    homeTeam: { name: 'Manchester City', logo: 'https://picsum.photos/seed/mancity/40/40' },
    awayTeam: { name: 'Tottenham Hotspur', logo: 'https://picsum.photos/seed/tottenham/40/40' },
    score: { home: 3, away: 1 },
    status: { type: 'inprogress', minute: 85 },
    league: 'Premier League',
  },
];
