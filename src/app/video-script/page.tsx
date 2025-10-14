
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Upload, Wand2, Film, Clapperboard, Pencil, BookOpen, Image as ImageIcon } from 'lucide-react';
import SkitDisplay from '@/components/skit-display';
import { generateDescriptionFromVideo } from '@/ai/flows/video-to-description-flow';
import { generateSkit } from '@/ai/flows/skit-generator-flow';
import { generateCreativeScript } from '@/ai/flows/creative-script-flow';
import { generateStoryboard, type StoryboardScene } from '@/ai/flows/script-to-storyboard-flow';
import Image from 'next/image';
import { generateVideoFromScript } from '@/ai/flows/script-to-video-flow';
import { generate2DVideoFromScript } from '@/ai/flows/script-to-2d-video-flow';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type GenerationState = 'idle' | 'describing' | 'generatingSkit' | 'generatingCreative' | 'generatingStoryboard' | 'generatingVideo' | 'generating2DVideo' | 'error';
type VideoType = 'cinematic' | '2d-animation';

export default function AIScriptGeneratorPage() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<GenerationState>('idle');
  const [description, setDescription] = useState<string>('');
  const [generatedSkit, setGeneratedSkit] = useState<string>('');
  const [creativeScript, setCreativeScript] = useState<string>('');
  const [storyboard, setStoryboard] = useState<StoryboardScene[]>([]);
  const [generatedVideos, setGeneratedVideos] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [activeTab, setActiveTab] = useState('description');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setVideoPreview(e.target?.result as string);
      reader.readAsDataURL(file);
      // Reset all generated content
      setDescription('');
      setGeneratedSkit('');
      setCreativeScript('');
      setStoryboard([]);
      setGeneratedVideos([]);
      setErrorMessage('');
      setGenerationState('idle');
      setActiveTab('description');
    }
  };

  const handleGenerateDescription = async () => {
    if (!videoPreview) return;
    setGenerationState('describing');
    setErrorMessage('');
    try {
      const generatedDesc = await generateDescriptionFromVideo(videoPreview);
      setDescription(generatedDesc);
      setActiveTab('description');
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to generate description. Please try again.');
      setGenerationState('error');
    } finally {
      if (generationState !== 'error') {
        setGenerationState('idle');
      }
    }
  };

  const handleGenerateSkit = async () => {
    if (!description) return;
    setGenerationState('generatingSkit');
    setErrorMessage('');
    try {
      const skit = await generateSkit(description);
      setGeneratedSkit(skit);
      setActiveTab('skit');
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to generate comedy skit. Please try again.');
      setGenerationState('error');
    } finally {
      if (generationState !== 'error') {
        setGenerationState('idle');
      }
    }
  };
  
  const handleGenerateCreativeScript = async () => {
    if (!description) return;
    setGenerationState('generatingCreative');
    setErrorMessage('');
    try {
      const script = await generateCreativeScript(description);
      setCreativeScript(script);
      setActiveTab('creative');
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to generate creative script. Please try again.');
      setGenerationState('error');
    } finally {
       if (generationState !== 'error') {
        setGenerationState('idle');
      }
    }
  };
  
  const handleGenerateStoryboard = async () => {
    const scriptToUse = creativeScript || generatedSkit;
    if (!scriptToUse) return;
    setGenerationState('generatingStoryboard');
    setErrorMessage('');
    try {
      const generatedStoryboard = await generateStoryboard(scriptToUse);
      setStoryboard(generatedStoryboard);
      setActiveTab('storyboard');
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to generate storyboard. Please try again.');
      setGenerationState('error');
    } finally {
      if (generationState !== 'error') {
        setGenerationState('idle');
      }
    }
  };

  const handleGenerateVideo = async (videoType: VideoType) => {
    const scriptToUse = creativeScript || generatedSkit;
    if (!scriptToUse) return;

    setGenerationState(videoType === 'cinematic' ? 'generatingVideo' : 'generating2DVideo');
    setErrorMessage('');
    setGeneratedVideos([]);

    try {
        let videos;
        if (videoType === 'cinematic') {
            videos = await generateVideoFromScript(scriptToUse);
        } else {
            videos = await generate2DVideoFromScript(scriptToUse);
        }
      setGeneratedVideos(videos);
      setActiveTab('video');
    } catch (error) {
      console.error(error);
      setErrorMessage(`Failed to generate ${videoType} video. Please try again.`);
      setGenerationState('error');
    } finally {
       if (generationState !== 'error') {
        setGenerationState('idle');
      }
    }
  };

  const isGenerating = generationState !== 'idle' && generationState !== 'error';
  const scriptAvailable = generatedSkit || creativeScript;

  return (
    <div className="bg-secondary/50 min-h-full py-8">
      <div className="container mx-auto max-w-4xl">
        <div className="space-y-8">
          <h1 className="text-4xl font-bold tracking-tight text-center text-primary">AI Script Generator</h1>
          
          <Card>
            <CardHeader>
              <CardTitle>1. Upload Your Video</CardTitle>
              <CardDescription>Select a short video clip to transform into a new creation.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-full sm:w-1/2">
                  <label htmlFor="video-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent relative overflow-hidden">
                    {videoPreview ? (
                      <video src={videoPreview} controls className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-muted-foreground">MP4, MOV, AVI (MAX. 100MB)</p>
                      </div>
                    )}
                  </label>
                  <input id="video-upload" type="file" className="hidden" accept="video/*" onChange={handleFileChange} />
                </div>
                <div className="w-full sm:w-1/2 space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Once you've uploaded a video, the AI will analyze it to create a detailed description. This description becomes the foundation for all other AI generations.
                    </p>
                    <Button onClick={handleGenerateDescription} disabled={!videoFile || isGenerating} className="w-full">
                        {generationState === 'describing' ? <Loader2 className="animate-spin" /> : <Wand2 />}
                        {generationState === 'describing' ? 'Analyzing Video...' : 'Generate Video Description'}
                    </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {(description || isGenerating) && (
            <Card>
              <CardHeader>
                <CardTitle>2. AI-Generated Content</CardTitle>
                <CardDescription>Your video has been analyzed. Now, bring it to life in new ways.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 md:grid-cols-5 mb-4">
                    <TabsTrigger value="description" disabled={!description}>
                      <Pencil className="mr-2" /> Description
                    </TabsTrigger>
                    <TabsTrigger value="skit" disabled={!generatedSkit}>
                      <Clapperboard className="mr-2" /> Skit
                    </TabsTrigger>
                    <TabsTrigger value="creative" disabled={!creativeScript}>
                      <BookOpen className="mr-2" /> Script
                    </TabsTrigger>
                    <TabsTrigger value="storyboard" disabled={storyboard.length === 0}>
                        <ImageIcon className="mr-2" /> Storyboard
                    </TabsTrigger>
                    <TabsTrigger value="video" disabled={generatedVideos.length === 0}>
                      <Film className="mr-2" /> Video
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="description">
                    <Card>
                      <CardHeader>
                        <CardTitle>Video Description</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {generationState === 'describing' ? (
                          <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin h-8 w-8" /></div>
                        ) : (
                          <Textarea value={description} readOnly rows={10} className="font-mono text-sm" />
                        )}
                      </CardContent>
                      <CardFooter className="flex-wrap gap-2">
                        <Button onClick={handleGenerateSkit} disabled={!description || isGenerating}>
                            {generationState === 'generatingSkit' ? <Loader2 className="animate-spin" /> : <Clapperboard />}
                            {generationState === 'generatingSkit' ? 'Writing Skit...' : 'Write as Comedy Skit'}
                        </Button>
                         <Button onClick={handleGenerateCreativeScript} disabled={!description || isGenerating}>
                            {generationState === 'generatingCreative' ? <Loader2 className="animate-spin" /> : <BookOpen />}
                            {generationState === 'generatingCreative' ? 'Writing Script...' : 'Write as Creative Script'}
                        </Button>
                      </CardFooter>
                    </Card>
                  </TabsContent>

                  <TabsContent value="skit">
                    <Card>
                       <CardHeader>
                         <CardTitle>Generated Comedy Skit</CardTitle>
                       </CardHeader>
                       <CardContent>
                         {generationState === 'generatingSkit' ? (
                           <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin h-8 w-8" /></div>
                         ) : (
                           <SkitDisplay skit={generatedSkit} />
                         )}
                       </CardContent>
                       <CardFooter className="flex-wrap gap-2">
                          <Button onClick={handleGenerateStoryboard} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generatingStoryboard' ? <Loader2 className="animate-spin" /> : <ImageIcon />}
                            {generationState === 'generatingStoryboard' ? 'Sketching...' : 'Generate Storyboard'}
                          </Button>
                          <Button onClick={() => handleGenerateVideo('cinematic')} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generatingVideo' ? <Loader2 className="animate-spin" /> : <Film />}
                            {generationState === 'generatingVideo' ? 'Rendering Cinematic...' : 'Generate Cinematic Video'}
                          </Button>
                          <Button onClick={() => handleGenerateVideo('2d-animation')} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generating2DVideo' ? <Loader2 className="animate-spin" /> : <Film />}
                            {generationState === 'generating2DVideo' ? 'Rendering 2D...' : 'Generate 2D Animation'}
                          </Button>
                       </CardFooter>
                    </Card>
                  </TabsContent>

                  <TabsContent value="creative">
                    <Card>
                       <CardHeader>
                         <CardTitle>Generated Creative Script</CardTitle>
                       </CardHeader>
                       <CardContent>
                         {generationState === 'generatingCreative' ? (
                           <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin h-8 w-8" /></div>
                         ) : (
                           <SkitDisplay skit={creativeScript} />
                         )}
                       </CardContent>
                       <CardFooter className="flex-wrap gap-2">
                          <Button onClick={handleGenerateStoryboard} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generatingStoryboard' ? <Loader2 className="animate-spin" /> : <ImageIcon />}
                            {generationState === 'generatingStoryboard' ? 'Sketching...' : 'Generate Storyboard'}
                          </Button>
                           <Button onClick={() => handleGenerateVideo('cinematic')} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generatingVideo' ? <Loader2 className="animate-spin" /> : <Film />}
                            {generationState === 'generatingVideo' ? 'Rendering Cinematic...' : 'Generate Cinematic Video'}
                          </Button>
                          <Button onClick={() => handleGenerateVideo('2d-animation')} disabled={!scriptAvailable || isGenerating}>
                            {generationState === 'generating2DVideo' ? <Loader2 className="animate-spin" /> : <Film />}
                            {generationState === 'generating2DVideo' ? 'Rendering 2D...' : 'Generate 2D Animation'}
                          </Button>
                       </CardFooter>
                    </Card>
                  </TabsContent>

                  <TabsContent value="storyboard">
                    <Card>
                        <CardHeader>
                            <CardTitle>Generated Storyboard</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {generationState === 'generatingStoryboard' ? (
                                <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin h-8 w-8" /></div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {storyboard.map((scene) => (
                                        <Card key={scene.scene} className="overflow-hidden">
                                            <div className="relative aspect-video">
                                                <Image src={scene.imageDataUri} alt={`Storyboard scene ${scene.scene}`} fill className="object-cover" />
                                            </div>
                                            <div className="p-4 text-sm">
                                                <p><span className="font-semibold">Scene {scene.scene}:</span> {scene.description}</p>
                                                <p className="mt-2"><span className="font-semibold">Shot:</span> {scene.shot}</p>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="video">
                     <Card>
                        <CardHeader>
                            <CardTitle>Generated Video</CardTitle>
                        </CardHeader>
                        <CardContent>
                             {isGenerating && (generationState === 'generatingVideo' || generationState === 'generating2DVideo') ? (
                                <div className="flex flex-col items-center justify-center p-8">
                                    <Loader2 className="animate-spin h-8 w-8 mb-4" />
                                    <p className="text-muted-foreground">Generating video... This may take a minute or two.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {generatedVideos.map((videoUri, index) => (
                                        <video key={index} src={videoUri} controls className="w-full rounded-lg" />
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                  </TabsContent>

                </Tabs>

                 {errorMessage && (
                    <div className="mt-4 text-center text-destructive-foreground bg-destructive/90 p-3 rounded-md">
                        <p>{errorMessage}</p>
                    </div>
                )}
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}

