import { SoccerBall } from 'lucide-react';
import { Icons } from '@/components/icons';
import MatchCard from '@/components/match-card';
import { MATCHES } from '@/lib/mock-data';

export default function Home() {
  const liveMatches = MATCHES.filter(
    (m) => m.status.type === 'inprogress' || m.status.type === 'halftime'
  );
  const upcomingMatches = MATCHES.filter((m) => m.status.type === 'notstarted');
  const finishedMatches = MATCHES.filter((m) => m.status.type === 'finished');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex items-center h-16 space-x-4">
          <div className="flex items-center gap-2">
            <Icons.logo className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              LiveScores
            </h1>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-8 space-y-12">
          <section>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              Live Matches
            </h2>
            {liveMatches.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {liveMatches.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">
                No live matches at the moment.
              </p>
            )}
          </section>

          <section>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">
              Finished
            </h2>
            <div className="space-y-4">
              {finishedMatches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-6 text-2xl font-semibold tracking-tight">
              Upcoming
            </h2>
            {upcomingMatches.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingMatches.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            ) : (
               <p className="text-muted-foreground">
                No upcoming matches scheduled.
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
