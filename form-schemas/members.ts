import { z } from 'zod';

export const addMemberSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter a name'),
  unit: z.string().trim().min(1, 'Enter a unit'),
  joinedYear: z.number().int().min(1900).max(2100),
});
