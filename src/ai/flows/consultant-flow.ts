'use server';

/**
 * @fileoverview A Genkit flow for conducting a consultation with an AI.
 */

import { ai } from '@/ai/genkit';
import {
  MessageSchema,
  ConsultationInputSchema,
  type ConsultationInput,
  type Message,
} from '@/lib/types';


// Define the main consultation flow
const consultationFlow = ai.defineFlow(
  {
    name: 'consultationFlow',
    inputSchema: ConsultationInputSchema,
    outputSchema: MessageSchema,
  },
  async ({ systemPrompt, messages }) => {
    // Get the last message from the user. The prompt to `generate` should be the user's latest query.
    const lastUserMessage = messages[messages.length - 1];

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-pro',
      system: systemPrompt,
      history: messages.slice(0, -1), // History is all messages except the last one
      prompt: lastUserMessage.content[0].text,
    });

    if (!output) {
      throw new Error('AI model returned no output.');
    }

    // The framework expects a 'Message' type, so we construct it.
    // The `output` from `ai.generate` already has the right structure.
    return output;
  }
);

/**
 * An exported wrapper function that allows client-side components to securely call
 * the Genkit flow.
 * @param input The input data for the consultation flow.
 * @returns The AI's response message.
 */
export async function conductConsultation(input: ConsultationInput): Promise<Message> {
  return await consultationFlow(input);
}
