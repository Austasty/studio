'use server';

/**
 * @fileoverview A Genkit flow for generating a creative script from a video description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ScriptInputSchema = z.string().describe('A description of a video.');
const ScriptOutputSchema = z.string();

export async function generateCreativeScript(description: string): Promise<string> {
  return creativeScriptGeneratorFlow(description);
}

const creativeScriptGeneratorPrompt = ai.definePrompt({
  name: 'creativeScriptGeneratorPrompt',
  input: { schema: z.object({ prompt: ScriptInputSchema }) },
  prompt: `
    You are a screenwriter.
    Your task is to take a description of a video and turn it into a simple script.
    
    RULES:
    - **Keep it Simple:** Use clear, simple, and easy-to-understand English.
    - **Stay True to the Original:** The script should be about 80% similar to the video description. Do not radically change the story, characters, or setting.
    - **Format as a Script:** Use standard script formatting (e.g., SCENE HEADING, CHARACTER, Dialogue, (Action)).
    - **Create a Clear Narrative:** The script should have a clear beginning, middle, and end based on the video.
    
    Here is the description of the video to transform:
    
    "{{prompt}}"
    
    Now, write the new script based on these rules.
  `,
});

const creativeScriptGeneratorFlow = ai.defineFlow(
  {
    name: 'creativeScriptGeneratorFlow',
    inputSchema: ScriptInputSchema,
    outputSchema: ScriptOutputSchema,
  },
  async (description) => {
    const response = await creativeScriptGeneratorPrompt({ prompt: description });
    const output = response.text;
    
    if (!output) {
      throw new Error('AI model returned no output.');
    }
    
    return output;
  }
);
