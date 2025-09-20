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
    const lastUserMessage = messages[messages.length - 1];

    // The system prompt must be passed as the first message in the history with a 'system' role.
    const systemMessage: Message = {
      role: 'system',
      content: [{ text: systemPrompt }],
    };
    
    // The history should contain the system message and all previous user/model messages.
    const history = [systemMessage, ...messages.slice(0, -1)];

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-pro',
      history: history,
      prompt: lastUserMessage.content[0].text,
    });

    if (!output) {
      throw new Error('AI model returned no output.');
    }

    // The framework expects a 'Message' type, and the `output` from `ai.generate`
    // already has the correct structure with role and content.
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
