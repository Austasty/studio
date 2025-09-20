'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { generateSkit } from '@/ai/flows/skit-generator-flow';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import SkitDisplay from '@/components/skit-display';

export default function Home() {
  const [videoDescription, setVideoDescription] = useState('');
  const [generatedSkit, setGeneratedSkit] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateSkit = async () => {
    if (!videoDescription.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a description of the video.',
      });
      return;
    }
    setLoading(true);
    setGeneratedSkit('');
    try {
      const response = await generateSkit(videoDescription);
      setGeneratedSkit(response);
    } catch (error) {
      console.error('Error generating skit:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate skit. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-8 flex flex-col items-center justify-center gap-2 text-center">
        <Icons.logo className="h-12 w-12 text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Comedy Skit Generator</h1>
        <p className="text-muted-foreground">
          Describe a video, and I&apos;ll rewrite it as a funnier, more original comedy skit!
        </p>
      </header>

      <main className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>1. Describe the Video</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="e.g., 'A cat slowly pushes a glass off a table while making eye contact with its owner.'"
              value={videoDescription}
              onChange={(e) => setVideoDescription(e.target.value)}
              rows={4}
              className="text-base"
            />
            <Button onClick={handleGenerateSkit} disabled={loading} className="mt-4">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Generate Funny Skit
            </Button>
          </CardContent>
        </Card>

        {generatedSkit && (
          <Card>
            <CardHeader>
              <CardTitle>2. Your New Comedy Skit!</CardTitle>
            </CardHeader>
            <CardContent>
              <SkitDisplay skit={generatedSkit} />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
