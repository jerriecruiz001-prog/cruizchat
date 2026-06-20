import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z
    .string({ required_error: 'Search query is required' })
    .trim()
    .min(1, 'Search query cannot be empty')
    .max(100, 'Search query too long'),
});

export type SearchQuery = z.infer<typeof searchQuerySchema>;
