import { z } from 'zod';

export const createConversationSchema = z.object({
  participantId: z
    .string({ required_error: 'participantId is required' })
    .regex(/^[a-f\d]{24}$/i, 'Invalid participant ID'),
});

export const sendMessageSchema = z.object({
  content: z
    .string({ required_error: 'Message content is required' })
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message cannot exceed 2000 characters'),
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
