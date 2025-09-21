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
    const response = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      prompt: [
        { text: `
          Analyze the provided video and generate a concise but detailed description.
          Your description must include these elements:
          1.  **Transcription:** Transcribe all spoken dialogue from the video.
          2.  **Setting:** Describe the environment and location.
          3.  **Characters:** Describe the people or characters involved.
          4.  **Key Actions:** Detail the main actions and events that occur.
          5.  **Overall Mood:** Describe the emotional tone and atmosphere of the video.
          
          This comprehensive description will be used by a writer to reimagine the story. Be as descriptive as possible.
        `},
        { media: { url: videoDataUri } }
      ]
    });

    const output = response.text;

    if (!output) {
      throw new Error('Failed to generate video description.');
    }

    return output;
  }
);
