import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { createProject } from '@/api/actions/projects/create-project';
import { createProjectSchema } from '@/form-schemas/projects';
import type { CreateProjectInput } from '@/types';

export function useCreateProjectForm(): {
  form: UseFormReturn<CreateProjectInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { title: '', summary: '', description: '', targetAmount: 0, startDate: '' },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await createProject(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
        return;
      }
      router.refresh();
    });
  });

  return { form, submit, isPending };
}
