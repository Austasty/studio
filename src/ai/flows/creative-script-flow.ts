'use server';

/**
 * @fileoverview A Genkit flow for generating a creative script from a video description.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ScriptInputSchema = z.string();
const ScriptOutputSchema = z.string();

export async function generateCreativeScript(description: string): Promise<string> {
  return creativeScriptGeneratorFlow(description);
}

const creativeScriptGeneratorPrompt = ai.definePrompt({
  name: 'creativeScriptGeneratorPrompt',
  input: { schema: ScriptInputSchema },
  output: { schema: ScriptOutputSchema },
  prompt: `
    You are a visionary screenwriter and master storyteller.
    Your task is to take a description of a video and transform it into a short, original, and highly creative script.
    
    RULES:
    - **Be Imaginative:** Do not just retell the story. Find a new perspective. Reimagine the characters, the setting, the plot. What if the hero was the villain? What if the scene was set in space?
    - **Be Original:** The script must be a new creation inspired by the video, not a direct adaptation.
    - **Format as a Script:** Use standard script formatting (e.g., SCENE HEADING, CHARACTER, Dialogue, (Action)).
    - **Create a Compelling Narrative:** Even if short, the script should have a clear beginning, middle, and end.
    
    Here is the description of the video to transform:
    
    "{{{description}}}"
    
    Now, write the new, more creative script.
  `,
});

const creativeScriptGeneratorFlow = ai.defineFlow(
  {
    name: 'creativeScriptGeneratorFlow',
    inputSchema: ScriptInputSchema,
    outputSchema: ScriptOutputSchema,
  },
  async (description) => {
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-pro',
      prompt: { template: creativeScriptGeneratorPrompt },
      input: { description },
    });
    
    if (!output) {
      throw new Error('AI model returned no output.');
    }
    
    return output;
  }
);
