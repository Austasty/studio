'use server';

/**
 * @fileoverview A Genkit flow for generating a storyboard from a script.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';

const StoryboardInputSchema = z.string().describe('A script for a video.');

const SceneSchema = z.object({
  scene: z.number().describe('The scene number.'),
  description: z.string().describe('A detailed visual description of the scene for an image generator. Focus on characters, setting, and key actions.'),
  shot: z.string().describe('A brief instruction on how to shoot this scene (e.g., camera angle, movement).'),
});

const StoryboardOutputSchema = z.object({
  storyboard: z.array(SceneSchema),
});

const StoryboardSceneSchema = z.object({
  scene: z.number(),
  description: z.string(),
  shot: z.string(),
  imageDataUri: z.string(),
});
export type StoryboardScene = z.infer<typeof StoryboardSceneSchema>;

export async function generateStoryboard(script: string): Promise<StoryboardScene[]> {
  return scriptToStoryboardFlow(script);
}

const storyboardPrompt = ai.definePrompt({
  name: 'storyboardPrompt',
  input: { schema: z.object({ prompt: StoryboardInputSchema }) },
  output: { schema: StoryboardOutputSchema },
  prompt: `
    You are a film director. Your task is to read the following script and break it down into a series of distinct scenes for a storyboard.

    For each scene, provide:
    1.  A detailed visual description for an image generation AI. Describe the characters, their appearance, their actions, the setting, and the overall mood.
    2.  A simple instruction for the camera shot (e.g., "Medium shot of a character talking," "Wide shot of the environment.").

    Here is the script:
    "{{prompt}}"

    Generate the storyboard now.
  `,
});

const scriptToStoryboardFlow = ai.defineFlow(
  {
    name: 'scriptToStoryboardFlow',
    inputSchema: StoryboardInputSchema,
    outputSchema: z.array(StoryboardSceneSchema),
  },
  async (script) => {
    const { output } = await storyboardPrompt({ prompt: script });
    if (!output?.storyboard) {
      throw new Error('Failed to generate storyboard scenes.');
    }

    const imageGenerationPromises = output.storyboard.map(async (scene) => {
      const { media } = await ai.generate({
        model: googleAI.model('imagen-4.0-fast-generate-001'),
        prompt: `Create a simple, clean storyboard sketch based on this description: ${scene.description}`,
      });

      return {
        ...scene,
        // imageDataUri: media.url || '',
        imageDataUri: media?.url ?? '',

      };
    });

    const storyboardWithImages = await Promise.all(imageGenerationPromises);

    return storyboardWithImages.filter(scene => !!scene.imageDataUri);
  }
);
