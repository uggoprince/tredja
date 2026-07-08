import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { addExpense } from '@/api/actions/projects/add-expense';
import { addExpenseSchema } from '@/form-schemas/projects';
import type { AddExpenseInput } from '@/types';

export function useAddExpenseForm(projectId: string): {
  form: UseFormReturn<AddExpenseInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<AddExpenseInput>({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: { projectId, label: '', amount: 0, date: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await addExpense(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
        return;
      }
      form.reset({ projectId, label: '', amount: 0, date: '' });
      router.refresh();
    });
  });

  return { form, submit, isPending };
}
