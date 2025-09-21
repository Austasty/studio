'use server';

/**
 * @fileoverview A Genkit flow for generating a description from an uploaded video.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const VideoInputSchema = z.object({
  videoDataUri: z.string().describe("A video file encoded as a data URI."),
});

const VideoDescriptionOutputSchema = z.string();

export async function generateDescriptionFromVideo(input: z.infer<typeof VideoInputSchema>): Promise<string> {
  return videoToDescriptionFlow(input);
}

const videoDescriptionPrompt = ai.definePrompt({
  name: 'videoDescriptionPrompt',
  input: { schema: VideoInputSchema },
  output: { schema: VideoDescriptionOutputSchema },
  prompt: `
    Analyze the provided video and generate a concise but detailed description of its core elements: the setting, characters, key actions, overall mood, and narrative.
    This description will be used by a writer to reimagine the story. Be as descriptive as possible.

    Video: {{media url=videoDataUri}}
  `,
});

const videoToDescriptionFlow = ai.defineFlow(
  {
    name: 'videoToDescriptionFlow',
    inputSchema: VideoInputSchema,
    outputSchema: z.string(),
  },
  async (input) => {
    const { output: description } = await videoDescriptionPrompt(input);

    if (!description) {
      throw new Error('Failed to generate video description.');
    }

    return description;
  }
);
