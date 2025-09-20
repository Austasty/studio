'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { generateSkit } from '@/ai/flows/skit-generator-flow';
import { generateSkitFromVideo } from '@/ai/flows/video-to-skit-flow';
import { generateSummaryFromVideo } from '@/ai/flows/video-summarizer-flow';
import { generateCreativeScriptFromVideo } from '@/ai/flows/video-to-creative-script-flow';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, X } from 'lucide-react';
import SkitDisplay from '@/components/skit-display';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type GenerationMode = 'skit' | 'summary' | 'creative';

export default function Home() {
  const [videoDescription, setVideoDescription] = useState('');
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [generationMode, setGenerationMode] = useState<GenerationMode>('skit');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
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

  const handleGenerate = async () => {
    if (!videoDescription.trim() && !videoFile) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please describe the video or upload a video file.',
      });
      return;
    }
    setLoading(true);
    setGeneratedOutput('');
    try {
      let response = '';
      if (videoFile) {
        const videoDataUri = await fileToDataURI(videoFile);
        if (generationMode === 'skit') {
          response = await generateSkitFromVideo({ videoDataUri });
        } else if (generationMode === 'summary') {
          response = await generateSummaryFromVideo({ videoDataUri });
        } else {
          response = await generateCreativeScriptFromVideo({ videoDataUri });
        }
      } else {
        if (generationMode === 'skit') {
            response = await generateSkit(videoDescription);
        } else {
            // For summary or creative script, we require a video upload.
             toast({
                variant: 'destructive',
                title: 'Video Required',
                description: 'Please upload a video to generate a summary or a creative script.',
            });
            setLoading(false);
            return;
        }
      }
      setGeneratedOutput(response);
    } catch (error) {
      console.error('Error generating output:', error);
      toast({
        variant: 'destructive',
        title: 'Error Generating Output',
        description: 'The AI failed to generate a response. This could be due to the video format or a temporary issue. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  const modeTitles: Record<GenerationMode, string> = {
    skit: 'Your New Comedy Skit!',
    summary: 'Video Summary',
    creative: 'Your New Creative Script!',
  };

  const buttonText: Record<GenerationMode, string> = {
    skit: 'Generate Funny Skit',
    summary: 'Generate Video Summary',
    creative: 'Generate Creative Script',
  }

  return (
    <div className="container mx-auto max-w-3xl p-4 md:p-6">
      <header className="mb-8 flex flex-col items-center justify-center gap-2 text-center">
        <Icons.logo className="h-12 w-12 text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">AI Video Transformer</h1>
        <p className="text-muted-foreground">
          Upload a video or describe one, and I&apos;ll rewrite it into something new!
        </p>
      </header>

      <main className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>1. Provide the Video Content</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="upload">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload Video</TabsTrigger>
                <TabsTrigger value="describe">Describe Manually (Skit Only)</TabsTrigger>
              </TabsList>
              <TabsContent value="upload" className="pt-4">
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
              </TabsContent>
              <TabsContent value="describe" className="pt-4">
                <Textarea
                  placeholder="e.g., 'A cat slowly pushes a glass off a table while making eye contact with its owner.'"
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  rows={4}
                  className="text-base"
                />
                <CardDescription className="mt-2 text-xs">
                  If you use this option, make sure you clear any uploaded video first. Video summary and creative scripts require a video upload.
                </CardDescription>
              </TabsContent>
            </Tabs>
            
            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium">Generation Mode</label>
                <Select value={generationMode} onValueChange={(value) => setGenerationMode(value as GenerationMode)}>
                  <SelectTrigger className="w-full md:w-[280px]">
                    <SelectValue placeholder="Select a generation mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="skit">Generate Funny Skit</SelectItem>
                    <SelectItem value="summary">Generate Video Summary</SelectItem>
                    <SelectItem value="creative">Generate Creative Script</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleGenerate} disabled={loading} className="w-full md:w-auto">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {buttonText[generationMode]}
              </Button>
            </div>
          </CardContent>
        </Card>

        {generatedOutput && (
          <Card>
            <CardHeader>
              <CardTitle>2. {modeTitles[generationMode]}</CardTitle>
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
