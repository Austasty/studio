'use server';

/**
 * @fileoverview A Genkit flow for generating a description from an uploaded video.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const VideoInputSchema = z.object({
  videoDataUri: z.string().describe("A video file encoded as a data URI."),
});

export async function generateDescriptionFromVideo(input: z.infer<typeof VideoInputSchema>): Promise<string> {
  return videoToDescriptionFlow(input);
}

const videoToDescriptionFlow = ai.defineFlow(
  {
    name: 'videoToDescriptionFlow',
    inputSchema: VideoInputSchema,
    outputSchema: z.string(),
  },
  async ({ videoDataUri }) => {
    const { output } = await ai.generate({
      prompt: [
        { text: `
          Analyze the provided video and generate a concise but detailed description of its core elements: the setting, characters, key actions, overall mood, and narrative.
          This description will be used by a writer to reimagine the story. Be as descriptive as possible.
        `},
        { media: { url: videoDataUri } }
      ],
      output: {
        schema: z.string(),
      }
    });

    if (!output) {
      throw new Error('Failed to generate video description.');
    }

    return output;
  }
);
