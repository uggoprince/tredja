import { z } from 'zod';

export const usernameSchema = z.string().trim().min(1, 'Enter a username');

// Passwords are not trimmed — a leading/trailing space the user actually
// typed shouldn't be silently dropped.
export const passwordSchema = z.string().min(1, 'Enter a password');

export const orgNameSchema = z.string().trim().min(1, 'Enter an organization name');

export const loginSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export const signupSchema = z.object({
  orgName: orgNameSchema,
  username: usernameSchema,
  password: passwordSchema,
});

export const acceptInviteSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export const orgPickerSchema = z.object({
  org: z.string().trim().min(1, 'Enter your organization name or slug'),
});
