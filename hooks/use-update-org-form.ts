import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { updateOrg } from '@/api/actions/settings/update-org';
import { updateOrgSchema } from '@/form-schemas/settings';
import type { UpdateOrgInput } from '@/types';

export function useUpdateOrgForm(defaultValues: UpdateOrgInput): {
  form: UseFormReturn<UpdateOrgInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<UpdateOrgInput>({
    resolver: zodResolver(updateOrgSchema),
    defaultValues,
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await updateOrg(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
        return;
      }
      router.refresh();
    });
  });

  return { form, submit, isPending };
}
