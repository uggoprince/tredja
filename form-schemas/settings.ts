import { z } from 'zod';

export const updateOrgSchema = z.object({
  name: z.string().trim().min(1, 'Enter an organization name'),
  tagline: z.string().trim(),
  establishedYear: z.number().int().min(1900).max(2100).nullable(),
  treasurerName: z.string().trim(),
  currency: z.string().trim().min(1),
});
