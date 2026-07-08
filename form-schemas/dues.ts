import { z } from 'zod';

export const toggleDuesStatusSchema = z.object({
  entryId: z.uuid(),
});

export const editDuesCellSchema = z.object({
  entryId: z.uuid(),
  key: z.string().trim().min(1),
  value: z.string(),
});

export const addDuesRowSchema = z.object({
  year: z.number().int(),
});

export const addDuesColumnSchema = z.object({
  year: z.number().int(),
  type: z.enum(['member', 'money', 'status', 'date', 'text', 'number']),
});
