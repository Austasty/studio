
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { generateSkit } from '@/ai/flows/skit-generator-flow';
import { generateCreativeScript } from '@/ai/flows/creative-script-flow';
import { generateDescriptionFromVideo } from '@/ai/flows/video-to-description-flow';
import { generateStoryboard } from '@/ai/flows/script-to-storyboard-flow';
import { generateVideoFromScript } from '@/ai/flows/script-to-video-flow';
import { generate2DVideoFromScript } from '@/ai/flows/script-to-2d-video-flow';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2, Upload, X } from 'lucide-react';
import SkitDisplay from '@/components/skit-display';
import Image from 'next/image';

type GenerationMode = 'skit' | 'creative';
type AdvancedGenerationMode = 'storyboard' | 'video' | '2d-video';

// This type was moved from the flow file to avoid a server export error
export interface StoryboardScene {
  scene: number;
  description: string;
  shot: string;
  imageDataUri: string;
}

export default function Home() {
  const [videoDescription, setVideoDescription] = useState('');
  const [generatedOutput, setGeneratedOutput] = useState('');
  const [storyboard, setStoryboard] = useState<StoryboardScene[]>([]);
  const [generatedVideos, setGeneratedVideos] = useState<string[]>([]);

  const [loadingSkit, setLoadingSkit] = useState(false);
  const [loadingCreative, setLoadingCreative] = useState(false);
  const [loadingDescription, setLoadingDescription] = useState(false);
  const [advancedLoadingMode, setAdvancedLoadingMode] = useState<AdvancedGenerationMode | null>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setVideoDescription('');
      setGeneratedOutput('');
      setStoryboard([]);
      setGeneratedVideos([]);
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
      const response = await generateDescriptionFromVideo(videoDataUri);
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

    if (mode === 'skit') {
      setLoadingSkit(true);
    } else {
      setLoadingCreative(true);
    }
    
    setGeneratedOutput('');
    setStoryboard([]);
    setGeneratedVideos([]);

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
      if (mode === 'skit') {
        setLoadingSkit(false);
      } else {
        setLoadingCreative(false);
      }
    }
  };

  const handleAdvancedGeneration = async (mode: AdvancedGenerationMode) => {
    if (!generatedOutput.trim()) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please generate a script or skit first.',
      });
      return;
    }
    setAdvancedLoadingMode(mode);
    setStoryboard([]);
    setGeneratedVideos([]);

    try {
      if (mode === 'storyboard') {
        const response = await generateStoryboard(generatedOutput);
        setStoryboard(response);
      } else if (mode === 'video') {
        const response = await generateVideoFromScript(generatedOutput);
        setGeneratedVideos(response);
      } else if (mode === '2d-video') {
        const response = await generate2DVideoFromScript(generatedOutput);
        setGeneratedVideos(response);
      }
    } catch (error) {
      console.error(`Error generating ${mode}:`, error);
      toast({
        variant: 'destructive',
        title: `Error Generating ${mode.charAt(0).toUpperCase() + mode.slice(1).replace('-', ' ')}`,
        description: 'The AI failed to generate the content. This can happen with overloaded services or complex requests. Please try again later.',
      });
    } finally {
      setAdvancedLoadingMode(null);
    }
  };

  const handleDownload = (dataUri: string, index: number) => {
    const link = document.createElement('a');
    link.href = dataUri;
    link.download = `scene_${index + 1}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
                    <Button onClick={() => handleGenerateCreativeContent('skit')} disabled={loadingSkit || loadingCreative} className="flex-grow md:flex-grow-0">
                        {loadingSkit ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Generate Funny Skit
                    </Button>
                     <Button onClick={() => handleGenerateCreativeContent('creative')} disabled={loadingSkit || loadingCreative} className="flex-grow md:flex-grow-0">
                        {loadingCreative ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Generate Creative Script
                    </Button>
                </div>
            </CardContent>
          </Card>
        )}

        {generatedOutput && (
          <Card>
            <CardHeader>
              <CardTitle>3. Your New Creation!</CardTitle>
            </CardHeader>
            <CardContent>
              <SkitDisplay skit={generatedOutput} />
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                 <Button onClick={() => handleAdvancedGeneration('storyboard')} disabled={advancedLoadingMode !== null} className="flex-grow md:flex-grow-0">
                    {advancedLoadingMode === 'storyboard' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Generate Storyboard
                </Button>
                <Button onClick={() => handleAdvancedGeneration('video')} disabled={advancedLoadingMode !== null} className="flex-grow md:flex-grow-0">
                    {advancedLoadingMode === 'video' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Generate Video
                </Button>
                <Button onClick={() => handleAdvancedGeneration('2d-video')} disabled={advancedLoadingMode !== null} className="flex-grow md:flex-grow-0">
                    {advancedLoadingMode === '2d-video' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Generate 2D Character Video
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {(advancedLoadingMode !== null) && (
             <div className="flex flex-col items-center justify-center p-8 gap-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Generating {advancedLoadingMode.replace('-', ' ')}... this can take a up to few minutes.</p>
             </div>
        )}

        {storyboard.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Storyboard</CardTitle>
              <CardDescription>Here are the key scenes from your script, with visual guides and shot directions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {storyboard.map((scene) => (
                <div key={scene.scene} className="grid md:grid-cols-2 gap-4 items-start">
                  <div className="relative aspect-video">
                     <Image
                        src={scene.imageDataUri}
                        alt={`Storyboard scene ${scene.scene}`}
                        fill
                        className="rounded-md object-cover border"
                      />
                  </div>
                  <div className="space-y-2">
                      <h3 className="font-bold">Scene {scene.scene}</h3>
                      <p className="text-sm"><strong className='text-muted-foreground'>Shot:</strong> {scene.shot}</p>
                      <p className="text-sm"><strong className='text-muted-foreground'>Description:</strong> {scene.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {generatedVideos.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Generated Video</CardTitle>
              <CardDescription>The AI has generated a short video for each scene in your script. Download them to assemble your final video.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {generatedVideos.map((videoUri, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold">Scene {index + 1}</h3>
                      <Button size="sm" onClick={() => handleDownload(videoUri, index)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                    <video src={videoUri} controls className="w-full rounded-md aspect-video" />
                  </div>
                ))}
            </CardContent>
          </Card>
        )}

      </main>
    </div>
  );
}

    