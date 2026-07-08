import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { login } from '@/api/actions/auth/login';
import { loginSchema } from '@/form-schemas/auth';
import type { LoginInput } from '@/types/auth';

export function useLoginForm(orgSlug: string): {
  form: UseFormReturn<LoginInput>;
  submit: () => void;
  isPending: boolean;
} {
  const [isPending, startTransition] = useTransition();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await login(orgSlug, data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
      }
    });
  });

  return { form, submit, isPending };
}
