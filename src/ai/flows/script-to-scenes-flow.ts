'use server';

/**
 * @fileoverview A Genkit flow for splitting a script into individual, video-sized scenes.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ScenesInputSchema = z.string().describe('A full script for a video.');
const ScenesOutputSchema = z.object({
  scenes: z.array(z.string().describe('A short, self-contained scene description suitable for an 8-second video clip.')),
});

const scriptToScenesPrompt = ai.definePrompt({
  name: 'scriptToScenesPrompt',
  input: { schema: z.object({ script: ScenesInputSchema }) },
  output: { schema: ScenesOutputSchema },
  prompt: `
    You are a film editor. Your task is to take a full script and break it down into a series of short, self-contained scene descriptions.
    Each scene description you create must be suitable for generating a single, 8-second video clip.

    RULES:
    - Analyze the script and identify logical breaks (e.g., change of location, new character action, significant dialogue).
    - For each break, create one scene description.
    - Each scene description should be a concise but complete instruction for a video generation AI.
    - Ensure the scenes, when combined, tell the full story of the original script.

    Here is the script to break down:
    
    "{{script}}"
    
    Now, generate the array of scene descriptions.
  `,
});

export async function splitScriptIntoScenes(script: string): Promise<string[]> {
  const { output } = await scriptToScenesPrompt({ script });
  if (!output || !output.scenes) {
    throw new Error('Failed to split script into scenes.');
  }
  return output.scenes;
}
