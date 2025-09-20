// In a real app, this would come from a live API
export interface Team {
  name: string;
  logoUrl: string;
}

export interface MatchStatus {
  type: 'live' | 'finished';
  display: string;
}

export interface Match {
  id: number;
  homeTeam: Team;
  awayTeam: Team;
  score: {
    home: number;
    away: number;
  };
  status: MatchStatus;
  league: string;
}

// Let's create a more realistic, stateful mock data source
let matches: Match[] = [
  {
    id: 1,
    homeTeam: { name: 'Man City', logoUrl: 'https://picsum.photos/seed/mancity/40/40' },
    awayTeam: { name: 'Arsenal', logoUrl: 'https://picsum.photos/seed/arsenal/40/40' },
    score: { home: 1, away: 0 },
    status: { type: 'live', display: "78'" },
    league: 'Premier League',
  },
  {
    id: 2,
    homeTeam: { name: 'Liverpool', logoUrl: 'https://picsum.photos/seed/liverpool/40/40' },
    awayTeam: { name: 'Chelsea', logoUrl: 'https://picsum.photos/seed/chelsea/40/40' },
    score: { home: 0, away: 0 },
    status: { type: 'live', display: "34'" },
    league: 'Premier League',
  },
    {
    id: 3,
    homeTeam: { name: 'Real Madrid', logoUrl: 'https://picsum.photos/seed/madrid/40/40' },
    awayTeam: { name: 'Barcelona', logoUrl: 'https://picsum.photos/seed/barca/40/40' },
    score: { home: 2, away: 2 },
    status: { type: 'finished', display: 'FT' },
    league: 'La Liga',
  },
  {
    id: 4,
    homeTeam: { name: 'Bayern', logoUrl: 'https://picsum.photos/seed/bayern/40/40' },
    awayTeam: { name: 'Dortmund', logoUrl: 'https://picsum.photos/seed/dortmund/40/40' },
    score: { home: 3, away: 1 },
    status: { type: 'finished', display: 'FT' },
    league: 'Bundesliga',
  },
    {
    id: 5,
    homeTeam: { name: 'Juventus', logoUrl: 'https://picsum.photos/seed/juve/40/40' },
    awayTeam: { name: 'Inter Milan', logoUrl: 'https://picsum.photos/seed/inter/40/40' },
    score: { home: 0, away: 0 },
    status: { type: 'live', display: "HT" },
    league: 'Serie A',
  },
];

const updateScores = () => {
  matches = matches.map(match => {
    if (match.status.type === 'live') {
      // Randomly decide if a goal is scored
      if (Math.random() < 0.05) { // 5% chance to score
        if (Math.random() < 0.5) {
          match.score.home += 1;
        } else {
          match.score.away += 1;
        }
      }
      
      // Update match time
      let time = parseInt(match.status.display);
      if (isNaN(time)) { // If it's HT
          time = 45;
      }
      if (time < 90) {
          time += 1;
          match.status.display = `${time}'`;
      } else {
          match.status = { type: 'finished', display: 'FT' };
      }
    }
    return match;
  });
};


export const getMatches = (): Match[] => {
  // Before returning, let's simulate some updates
  updateScores();
  // Return a deep copy to avoid mutation issues in React
  return JSON.parse(JSON.stringify(matches));
};
