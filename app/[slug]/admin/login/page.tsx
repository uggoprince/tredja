'use client';

import { FormProvider } from 'react-hook-form';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { paths } from '@/lib/paths';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useLoginForm } from '@/hooks/use-login-form';

export default function AdminLoginPage() {
  const { slug } = useParams<{ slug: string }>();
  const { form, submit, isPending } = useLoginForm(slug);

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--paper) px-4">
      <FormProvider {...form}>
        <form
          onSubmit={submit}
          className="w-full max-w-80 flex flex-col gap-4 bg-(--surface) border border-(--line) rounded-lg p-6 shadow-(--shadow-card)"
        >
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">{slug}</div>
            <h1 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-(--ink)">Admin sign in</h1>
          </div>

          <FormField name="username" label="Username" autoComplete="username" />
          <FormField name="password" label="Password" type="password" autoComplete="current-password" />

          <FormRootError message={form.formState.errors.root?.message} />

          <Button type="submit" tbtnVariant="primary" className="justify-center" isPending={isPending} pendingLabel="Signing in…">
            Sign in
          </Button>

          <p className="text-[12.5px] text-muted-foreground text-center">
            New here?{' '}
            <Link href={paths.signup()} className="text-(--accent-ink)">Create an organization</Link>
          </p>
        </form>
      </FormProvider>
    </div>
  );
}
