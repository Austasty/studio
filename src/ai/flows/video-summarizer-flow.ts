'use server';

/**
 * @fileoverview A Genkit flow for generating a summary from an uploaded video.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const VideoInputSchema = z.object({
  videoDataUri: z.string().describe("A video file encoded as a data URI."),
});

const VideoSummaryOutputSchema = z.string();

export async function generateSummaryFromVideo(input: z.infer<typeof VideoInputSchema>): Promise<string> {
  return videoSummarizerFlow(input);
}

const videoSummaryPrompt = ai.definePrompt({
  name: 'videoSummaryPrompt',
  input: { schema: VideoInputSchema },
  output: { schema: VideoSummaryOutputSchema },
  prompt: `
    Analyze the provided video and generate a concise but detailed summary of the events and subjects within it.
    Focus on the key actions, objects, people, and the overall context. The summary should be factual and descriptive.

    Video: {{media url=videoDataUri}}
  `,
});

const videoSummarizerFlow = ai.defineFlow(
  {
    name: 'videoSummarizerFlow',
    inputSchema: VideoInputSchema,
    outputSchema: z.string(),
  },
  async ({ videoDataUri }) => {
    const { output: summary } = await ai.generate({
        model: 'googleai/gemini-2.5-pro',
        prompt: { template: videoSummaryPrompt },
        input: { videoDataUri },
    });

    if (!summary) {
      throw new Error('Failed to generate video summary.');
    }

    return summary;
  }
);
