import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { acceptInvite } from '@/api/actions/invites/accept-invite';
import { acceptInviteSchema } from '@/form-schemas/auth';
import type { AcceptInviteInput } from '@/types/auth';

export function useAcceptInviteForm(token: string): {
  form: UseFormReturn<AcceptInviteInput>;
  submit: () => void;
  isPending: boolean;
} {
  const [isPending, startTransition] = useTransition();
  const form = useForm<AcceptInviteInput>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await acceptInvite(token, data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
      }
    });
  });

  return { form, submit, isPending };
}
