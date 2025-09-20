'use client';

import {useState, useEffect} from 'react';
import {getMatches, Match} from '@/lib/mock-data';
import MatchCard from '@/components/match-card';
import {Icons} from '@/components/icons';

export default function Home() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial data fetch
    const fetchMatches = () => {
      const newMatches = getMatches();
      setMatches(newMatches);
      setLoading(false);
    };

    fetchMatches();

    // Set up an interval to fetch updated scores every 3 seconds
    const interval = setInterval(fetchMatches, 3000);

    // Clean up the interval when the component unmounts
    return () => clearInterval(interval);
  }, []);

  const liveMatches = matches.filter((m) => m.status.type === 'live');
  const finishedMatches = matches.filter((m) => m.status.type === 'finished');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Icons.logo className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">LiveScore</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6">
        {loading ? (
          <div className="text-center text-muted-foreground">
            Loading matches...
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="mb-4 text-2xl font-semibold text-primary">Live</h2>
              {liveMatches.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {liveMatches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No live matches right now.</p>
              )}
            </div>

            <div>
              <h2 className="mb-4 text-xl font-semibold">Finished</h2>
              <div className="space-y-3">
                {finishedMatches.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
