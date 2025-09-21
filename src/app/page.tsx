'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { generateSkit } from '@/ai/flows/skit-generator-flow';
import { generateCreativeScript } from '@/ai/flows/creative-script-flow';
import { generateDescriptionFromVideo } from '@/ai/flows/video-to-description-flow';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, X } from 'lucide-react';
import SkitDisplay from '@/components/skit-display';

type GenerationMode = 'skit' | 'creative';

export default function Home() {
  const [videoDescription, setVideoDescription] = useState('');
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingDescription, setLoadingDescription] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoDescription(''); // Clear previous description
      setGeneratedOutput(''); // Clear previous output
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const fileToDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleGenerateDescription = async () => {
    if (!videoFile) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please upload a video file first.',
      });
      return;
    }
    setLoadingDescription(true);
    setVideoDescription('');
    setGeneratedOutput('');

    try {
      const videoDataUri = await fileToDataURI(videoFile);
      const response = await generateDescriptionFromVideo({ videoDataUri });
      setVideoDescription(response);
    } catch (error) {
      console.error('Error generating description:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Description',
        description: 'The AI failed to analyze the video. Please try another video or try again later.',
      });
    } finally {
      setLoadingDescription(false);
    }
  };

  const handleGenerateCreativeContent = async (mode: GenerationMode) => {
    if (!videoDescription.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please generate a video description first.',
      });
      return;
    }
    setLoading(true);
    setGeneratedOutput('');
    try {
      let response = '';
      if (mode === 'skit') {
        response = await generateSkit(videoDescription);
      } else {
        response = await generateCreativeScript(videoDescription);
      }
      setGeneratedOutput(response);
    } catch (error) {
      console.error('Error generating output:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Output',
        description: 'The AI failed to generate a response. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };
  
  const modeTitles: Record<GenerationMode, string> = {
    skit: 'Your New Comedy Skit!',
    creative: 'Your New Creative Script!',
  };

  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-8 flex flex-col items-center justify-center gap-2 text-center">
        <Icons.logo className="h-12 w-12 text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Cliptra</h1>
        <p className="text-muted-foreground">
          Upload a video, let AI describe it, then rewrite it into something new!
        </p>
      </header>

      <main className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>1. Upload a Video</CardTitle>
            <CardDescription>Upload a video file to get started. The AI will analyze its content.</CardDescription>
          </CardHeader>
          <CardContent>
            {!videoPreview ? (
              <div
                className="flex items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer border-border hover:bg-muted"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <Upload className="w-8 h-8" />
                  <p className="text-sm">Click to upload a video</p>
                  <p className="text-xs">(MP4, WebM, etc.)</p>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="video/*"
                  onChange={handleFileChange}
                />
              </div>
            ) : (
              <div className="relative">
                <video src={videoPreview} controls className="w-full rounded-md aspect-video" />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-7 w-7"
                  onClick={handleRemoveVideo}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
             <Button onClick={handleGenerateDescription} disabled={loadingDescription || !videoFile} className="w-full md:w-auto mt-4">
                {loadingDescription ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {loadingDescription ? 'Analyzing Video...' : 'Generate Video Description'}
              </Button>
          </CardContent>
        </Card>

        {videoDescription && (
          <Card>
            <CardHeader>
              <CardTitle>2. Generate Creative Content</CardTitle>
              <CardDescription>
                Use the AI-generated description below to create a new skit or script. You can edit the description before generating.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <Textarea
                  placeholder="The AI-generated description of your video will appear here."
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  rows={6}
                  className="text-base"
                />
                <div className="mt-4 flex flex-wrap gap-2">
                    <Button onClick={() => handleGenerateCreativeContent('skit')} disabled={loading} className="flex-grow md:flex-grow-0">
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Generate Funny Skit
                    </Button>
                     <Button onClick={() => handleGenerateCreativeContent('creative')} disabled={loading} className="flex-grow md:flex-grow-0">
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Generate Creative Script
                    </Button>
                </div>
            </CardContent>
          </Card>
        )}

        {loading && (
             <div className="flex items-center justify-center p-8">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
             </div>
        )}

        {generatedOutput && (
          <Card>
            <CardHeader>
               {/* This title is now dynamic based on what was last generated */}
              <CardTitle>Your New Creation!</CardTitle>
            </CardHeader>
            <CardContent>
              <SkitDisplay skit={generatedOutput} />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
