import { History, Newspaper } from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import NewsFeedView from '@/components/news-feed-view';
import HistoricalDataView from '@/components/historical-data-view';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-40 w-full border-b bg-background">
        <div className="container flex items-center h-16 space-x-4 sm:justify-between sm:space-x-0">
          <div className="flex items-center gap-2">
            <Icons.logo className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              PairWise
            </h1>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-8">
          <Tabs defaultValue="live" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 md:w-[400px]">
              <TabsTrigger value="live">
                <Newspaper className="w-4 h-4 mr-2" />
                Live Feed
              </TabsTrigger>
              <TabsTrigger value="history">
                <History className="w-4 h-4 mr-2" />
                Historical Data
              </TabsTrigger>
            </TabsList>
            <TabsContent value="live">
              <NewsFeedView />
            </TabsContent>
            <TabsContent value="history">
              <HistoricalDataView />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
