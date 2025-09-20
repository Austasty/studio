'use server';

/**
 * @fileoverview A Genkit flow for generating a creative script from an uploaded video.
 * This flow orchestrates two steps:
 * 1. Describe the video content.
 * 2. Pass the description to the creative script generator flow.
 */

import { ai } from '@/ai/genkit';
import { generateCreativeScript } from './creative-script-flow';
import { z } from 'zod';

const VideoInputSchema = z.object({
  videoDataUri: z.string().describe("A video file encoded as a data URI."),
});

const VideoDescriptionOutputSchema = z.string();

export async function generateCreativeScriptFromVideo(input: z.infer<typeof VideoInputSchema>): Promise<string> {
  return videoToCreativeScriptFlow(input);
}

const videoDescriptionPrompt = ai.definePrompt({
  name: 'videoDescriptionForCreativeScriptPrompt',
  input: { schema: VideoInputSchema },
  output: { schema: VideoDescriptionOutputSchema },
  prompt: `
    Analyze the provided video and generate a concise but detailed description of its core elements: the setting, characters, key actions, overall mood, and narrative.
    This description will be used by a screenwriter to reimagine the story.

    Video: {{media url=videoDataUri}}
  `,
});

const videoToCreativeScriptFlow = ai.defineFlow(
  {
    name: 'videoToCreativeScriptFlow',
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

    // Step 2: Pass the generated description to the creative script generator flow.
    const script = await generateCreativeScript(description);

    return script;
  }
);
