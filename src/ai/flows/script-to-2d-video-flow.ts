'use server';

/**
 * @fileoverview A Genkit flow for generating multiple 2D character video scenes from a script.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';
import { splitScriptIntoScenes } from './script-to-scenes-flow';

const VideoInputSchema = z.string().describe('A script for a video.');
const VideoOutputSchema = z.array(z.string()).describe('An array of video data URIs (e.g., data:video/mp4;base64,...).');

export async function generate2DVideoFromScript(script: string): Promise<string[]> {
    return scriptTo2DVideoFlow(script);
}

const scriptTo2DVideoFlow = ai.defineFlow(
  {
    name: 'scriptTo2DVideoFlow',
    inputSchema: VideoInputSchema,
    outputSchema: VideoOutputSchema,
  },
  async (script) => {
    const scenes = await splitScriptIntoScenes(script);

    const videoGenerationPromises = scenes.map(async (scene) => {
      let { operation } = await ai.generate({
        model: googleAI.model('veo-3.0-generate-preview'),
        prompt: `Generate an 8-second video with sound in a 2D animated cartoon style based on the following scene description: ${scene}`,
      });

      if (!operation) {
        throw new Error('Expected the model to return an operation for a scene.');
      }

      // Poll for completion
      while (!operation.done) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.checkOperation(operation);
      }

      if (operation.error) {
        console.error(`Failed to generate 2D video for a scene: ${operation.error.message}`);
        return null;
      }

      const video = operation.output?.message?.content.find((p) => !!p.media);
      if (!video || !video.media?.url) {
        return null;
      }
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable not set.');
      }

      const videoDownloadUrl = `${video.media.url}&key=${apiKey}`;
      const videoResponse = await fetch(videoDownloadUrl);

      if (!videoResponse.ok) {
        console.error(`Failed to download 2D video file for a scene. Status: ${videoResponse.statusText}`);
        return null;
      }

      const videoBuffer = await videoResponse.arrayBuffer();
      const base64Video = Buffer.from(videoBuffer).toString('base64');
      const contentType = video.media.contentType || 'video/mp4';

      return `data:${contentType};base64,${base64Video}`;
    });

    const videoUris = await Promise.all(videoGenerationPromises);
    
    const validVideoUris = videoUris.filter((uri): uri is string => uri !== null);

    if (validVideoUris.length === 0 && scenes.length > 0) {
        throw new Error('Failed to generate any 2D video clips from the script.');
    }

    return validVideoUris;
  }
);
