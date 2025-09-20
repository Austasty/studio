'use server';

/**
 * @fileoverview A Genkit flow for generating a comedy skit from a video description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SkitInputSchema = z.string();
const SkitOutputSchema = z.string();

export async function generateSkit(description: string): Promise<string> {
  return skitGeneratorFlow(description);
}

const skitGeneratorPrompt = ai.definePrompt({
  name: 'skitGeneratorPrompt',
  input: { schema: SkitInputSchema },
  output: { schema: SkitOutputSchema },
  prompt: `
    You are a world-class comedy writer with a sharp, absurdist sense of humor.
    Your task is to take a description of a video and rewrite it into a short, original, and hilarious comedy skit script.
    
    RULES:
    - **Be Original:** Do not just describe the video. Reimagine it. Twist the concept. Find a new, unexpected angle.
    - **Be Funny:** Use comedic devices like irony, exaggeration, relatable situations, and unexpected punchlines.
    - **Format as a Script:** Use standard script formatting (e.g., SCENE HEADING, CHARACTER, Dialogue, (Action)).
    - **Keep it Short:** The skit should be concise and punchy, suitable for a short video.
    
    Here is the description of the video to transform:
    
    "{{{description}}}"
    
    Now, write the new, funnier comedy skit script.
  `,
});

const skitGeneratorFlow = ai.defineFlow(
  {
    name: 'skitGeneratorFlow',
    inputSchema: SkitInputSchema,
    outputSchema: SkitOutputSchema,
  },
  async (description) => {
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-pro',
      prompt: { template: skitGeneratorPrompt },
      input: { description },
    });
    
    if (!output) {
      throw new Error('AI model returned no output.');
    }
    
    return output;
  }
);
