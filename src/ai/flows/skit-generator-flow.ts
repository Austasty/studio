'use server';

/**
 * @fileoverview A Genkit flow for generating a comedy skit from a video description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SkitInputSchema = z.string().describe("A description of a video.");
const SkitOutputSchema = z.string();

export async function generateSkit(description: string): Promise<string> {
  return skitGeneratorFlow(description);
}

const skitGeneratorPrompt = ai.definePrompt({
  name: 'skitGeneratorPrompt',
  input: { schema: z.object({ prompt: SkitInputSchema }) },
  prompt: `
    You are a comedy writer.
    Your task is to take a description of a video and rewrite it into a short, simple, and funny comedy skit script.
    
    RULES:
    - **Keep it Simple:** Use clear, simple, and easy-to-understand English.
    - **Stay True to the Original:** The script should be about 80% similar to the video description. Find the humor in the existing situation rather than inventing a completely new one.
    - **Format as a Script:** Use standard script formatting (e.g., SCENE HEADING, CHARACTER, Dialogue, (Action)).
    - **Be Funny:** Use comedic devices like irony and exaggeration on the events from the video.
    
    Here is the description of the video to transform:
    
    "{{prompt}}"
    
    Now, write the new, funnier comedy skit script based on these rules.
  `,
});

const skitGeneratorFlow = ai.defineFlow(
  {
    name: 'skitGeneratorFlow',
    inputSchema: SkitInputSchema,
    outputSchema: SkitOutputSchema,
  },
  async (description) => {
    const response = await skitGeneratorPrompt({ prompt: description });
    const output = response.text;
    
    if (!output) {
      throw new Error('AI model returned no output.');
    }
    
    return output;
  }
);
