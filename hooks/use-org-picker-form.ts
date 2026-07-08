import { useTransition } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { slugify, InvalidSlugError } from '@/lib/auth/slug';
import { paths } from '@/lib/paths';
import { orgPickerSchema } from '@/form-schemas/auth';
import type { OrgPickerInput } from '@/types/auth';

export function useOrgPickerForm(): {
  form: UseFormReturn<OrgPickerInput>;
  submit: () => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<OrgPickerInput>({
    resolver: zodResolver(orgPickerSchema),
    defaultValues: { org: '' },
  });

  const submit = form.handleSubmit((data) => {
    let slug: string;
    try {
      slug = slugify(data.org);
    } catch (err) {
      if (err instanceof InvalidSlugError) {
        form.setError('org', { message: err.message });
        return;
      }
      throw err;
    }
    startTransition(() => {
      router.push(paths.orgAdminLogin(slug));
    });
  });

  return { form, submit, isPending };
}
