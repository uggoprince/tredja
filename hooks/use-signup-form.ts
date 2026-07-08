import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signup } from '@/api/actions/auth/signup';
import { signupSchema } from '@/form-schemas/auth';
import type { SignupInput } from '@/types/auth';

export function useSignupForm(): {
  form: UseFormReturn<SignupInput>;
  submit: () => void;
  isPending: boolean;
} {
  const [isPending, startTransition] = useTransition();
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { orgName: '', username: '', password: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await signup(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
      }
    });
  });

  return { form, submit, isPending };
}
