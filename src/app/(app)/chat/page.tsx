
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ChatPage() {
  return (
    <div className="bg-secondary/50 min-h-screen">
      <div className="container mx-auto max-w-2xl py-4">
        <Card>
          <CardHeader>
            <CardTitle>Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Your conversations will appear here.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
