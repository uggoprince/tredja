'use client';

import { FormProvider } from 'react-hook-form';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useAcceptInviteForm } from '@/hooks/use-accept-invite-form';

export function AcceptInviteForm({ token }: Readonly<{ token: string }>) {
  const { form, submit, isPending } = useAcceptInviteForm(token);

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FormField name="username" label="Choose a username" autoComplete="username" />
        <FormField name="password" label="Choose a password" type="password" autoComplete="new-password" />

        <FormRootError message={form.formState.errors.root?.message} />

        <Button type="submit" tbtnVariant="primary" className="justify-center" isPending={isPending} pendingLabel="Joining…">
          Join organization
        </Button>
      </form>
    </FormProvider>
  );
}
