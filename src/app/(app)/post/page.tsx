
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PostPage() {
  return (
    <div className="bg-secondary/50 min-h-screen">
      <div className="container mx-auto max-w-2xl py-4">
        <Card>
          <CardHeader>
            <CardTitle>Create a New Post</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">This feature is under construction. Soon you'll be able to list items for sale here!</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
