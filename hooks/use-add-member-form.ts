import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { addMember } from '@/api/actions/members/add-member';
import { addMemberSchema } from '@/form-schemas/members';
import type { AddMemberInput } from '@/types';

export function useAddMemberForm(): {
  form: UseFormReturn<AddMemberInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<AddMemberInput>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { fullName: '', unit: '', joinedYear: new Date().getFullYear() },
  });

  const submit = form.handleSubmit((data) => {
    startTransition(async () => {
      const result = await addMember(data);
      if (result?.error) {
        form.setError(result.error.field ?? 'root', { message: result.error.message });
        return;
      }
      form.reset({ fullName: '', unit: '', joinedYear: new Date().getFullYear() });
      router.refresh();
    });
  });

  return { form, submit, isPending };
}
