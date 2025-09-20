'use server';

/**
 * @fileoverview A Genkit flow for generating a comedy skit from an uploaded video.
 * This flow orchestrates two steps:
 * 1. Describe the video content.
 * 2. Pass the description to the skit generator flow.
 */

import { ai } from '@/ai/genkit';
import { generateSkit } from './skit-generator-flow';
import { z } from 'zod';

const VideoInputSchema = z.object({
  videoDataUri: z.string().describe("A video file encoded as a data URI."),
});

const VideoDescriptionOutputSchema = z.string();

export async function generateSkitFromVideo(input: z.infer<typeof VideoInputSchema>): Promise<string> {
  return videoToSkitFlow(input);
}

const videoDescriptionPrompt = ai.definePrompt({
  name: 'videoDescriptionPrompt',
  input: { schema: VideoInputSchema },
  output: { schema: VideoDescriptionOutputSchema },
  prompt: `
    Analyze the provided video and generate a concise but detailed description of the events and subjects within it.
    Focus on the key actions, interactions, and the overall context. This description will be used by a comedy writer.

    Video: {{media url=videoDataUri}}
  `,
});

const videoToSkitFlow = ai.defineFlow(
  {
    name: 'videoToSkitFlow',
    inputSchema: VideoInputSchema,
    outputSchema: z.string(),
  },
  async ({ videoDataUri }) => {
    // Step 1: Generate a description of the video.
    const { output: description } = await ai.generate({
        model: 'googleai/gemini-2.5-pro',
        prompt: { template: videoDescriptionPrompt },
        input: { videoDataUri },
    });

    if (!description) {
      throw new Error('Failed to generate video description.');
    }

    // Step 2: Pass the generated description to the skit generator flow.
    const skit = await generateSkit(description);

    return skit;
  }
);
