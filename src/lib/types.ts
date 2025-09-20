import { z } from 'zod';

// Define the schema for a single message in the chat
export const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.array(z.object({ text: z.string() })),
});
export type Message = z.infer<typeof MessageSchema>;

// Define the schema for the input to the consultation flow
export const ConsultationInputSchema = z.object({
  systemPrompt: z.string(),
  messages: z.array(MessageSchema),
});
export type ConsultationInput = z.infer<typeof ConsultationInputSchema>;
