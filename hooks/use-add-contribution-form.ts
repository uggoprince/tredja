import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { addContribution } from '@/api/actions/projects/add-contribution';
import { addContributionSchema } from '@/form-schemas/projects';
import type { AddContributionInput } from '@/types';

export function useAddContributionForm(projectId: string): {
  form: UseFormReturn<AddContributionInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<AddContributionInput>({
    resolver: zodResolver(addContributionSchema),
    defaultValues: { projectId, who: '', amount: 0, date: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await addContribution(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
        return;
      }
      form.reset({ projectId, who: '', amount: 0, date: '' });
      router.refresh();
    });
  });

  return { form, submit, isPending };
}
