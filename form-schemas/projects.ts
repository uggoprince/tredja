import { z } from 'zod';

export const createProjectSchema = z.object({
  title: z.string().trim().min(1, 'Enter a project name'),
  summary: z.string().trim().min(1, 'Enter a short summary'),
  description: z.string().trim().min(1, 'Enter a description'),
  targetAmount: z.number().positive('Enter a target amount'),
  startDate: z.string().trim().min(1, 'Choose a start date'),
});

export const addContributionSchema = z.object({
  projectId: z.uuid(),
  who: z.string().trim().min(1, 'Enter a source'),
  amount: z.number().positive('Enter an amount'),
  date: z.string().trim().min(1, 'Choose a date'),
});

export const addExpenseSchema = z.object({
  projectId: z.uuid(),
  label: z.string().trim().min(1, 'Enter an item'),
  amount: z.number().positive('Enter an amount'),
  date: z.string().trim().min(1, 'Choose a date'),
});
