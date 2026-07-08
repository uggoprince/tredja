'use client';

import { FormProvider } from 'react-hook-form';
import { FormField } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useOrgPickerForm } from '@/hooks/use-org-picker-form';

export default function AdminOrgPickerPage() {
  const { form, submit, isPending } = useOrgPickerForm();

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--paper) px-4">
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          className="w-full max-w-80 flex flex-col gap-4 bg-(--surface) border border-(--line) rounded-lg p-6 shadow-(--shadow-card)"
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">Tredger</div>
            <h1 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-(--ink)">Admin sign in</h1>
          </div>

          <div className="flex flex-col gap-1.5">
            <FormField name="org" label="Organization" />
            <span className="text-[11px] font-normal text-muted-foreground">The organization name or slug you signed up with</span>
          </div>

          <Button type="submit" tbtnVariant="primary" className="justify-center" isPending={isPending}>
            Continue
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
