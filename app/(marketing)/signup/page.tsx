'use client';

import { FormProvider } from 'react-hook-form';
import Link from 'next/link';
import { paths } from '@/lib/paths';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useSignupForm } from '@/hooks/use-signup-form';

export default function SignupPage() {
  const { form, submit, isPending } = useSignupForm();

  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          className="w-full max-w-80 flex flex-col gap-4 bg-(--surface) border border-(--line) rounded-lg p-6 shadow-(--shadow-card)"
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">Tredger</div>
            <h1 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-(--ink)">Create your organization</h1>
          </div>

          <FormField name="orgName" label="Organization name" />
          <FormField name="username" label="Your username" autoComplete="username" />
          <FormField name="password" label="Password" type="password" autoComplete="new-password" />

          <FormRootError message={form.formState.errors.root?.message} />

          <Button type="submit" tbtnVariant="primary" className="justify-center" isPending={isPending} pendingLabel="Creating…">
            Create organization
          </Button>

          <p className="text-[12.5px] text-muted-foreground text-center">
            Already have an account?{' '}
            <Link href={paths.adminOrgPicker()} className="text-(--accent-ink)">Sign in</Link>
          </p>
        </form>
      </FormProvider>
    </div>
  );
}
