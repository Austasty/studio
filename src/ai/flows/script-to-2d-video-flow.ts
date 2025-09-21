'use server';

/**
 * @fileoverview A Genkit flow for generating a 2D character video from a script.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';

const VideoInputSchema = z.string().describe('A script for a video.');
const VideoOutputSchema = z.string().describe('A video data URI (e.g., data:video/mp4;base64,...).');

export async function generate2DVideoFromScript(script: string): Promise<string> {
    return scriptTo2DVideoFlow(script);
}

const scriptTo2DVideoFlow = ai.defineFlow(
  {
    name: 'scriptTo2DVideoFlow',
    inputSchema: VideoInputSchema,
    outputSchema: VideoOutputSchema,
  },
  async (script) => {
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: `Generate a short, 5-second video in a 2D animated cartoon style based on the following script: ${script}`,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Poll for completion
    while (!operation.done) {
      // Wait for 5 seconds before checking again.
      await new Promise((resolve) => setTimeout(resolve, 5000));
      operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
      throw new Error('Failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video || !video.media?.url) {
      throw new Error('Failed to find the generated video in the operation result.');
    }

    // The Veo API returns a GCS URL that requires an API key to access.
    // We will fetch it on the server and convert it to a data URI to send to the client.
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable not set.');
    }

    const videoDownloadUrl = `${video.media.url}&key=${apiKey}`;
    const videoResponse = await fetch(videoDownloadUrl);

    if (!videoResponse.ok) {
      throw new Error(`Failed to download video file. Status: ${videoResponse.statusText}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();
    const base64Video = Buffer.from(videoBuffer).toString('base64');
    const contentType = video.media.contentType || 'video/mp4';

    return `data:${contentType};base64,${base64Video}`;
  }
);
