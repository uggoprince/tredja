'use client';

import { FormProvider } from 'react-hook-form';
import { initialsOf } from '@/lib/helpers';
import { Member, YearDues } from '@/types';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useAddMemberForm } from '@/hooks/use-add-member-form';

function AddMemberForm() {
  const { form, submit, isPending } = useAddMemberForm();

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3" style={{ marginBottom: 16 }}>
        <FormField name="fullName" label="Name" />
        <FormField name="unit" label="Unit" />
        <FormField name="joinedYear" label="Joined" type="number" valueAsNumber />
        <Button type="submit" tbtnVariant="primary" isPending={isPending} pendingLabel="Adding…">
          Add member
        </Button>
        <FormRootError message={form.formState.errors.root?.message} />
      </form>
    </FormProvider>
  );
}

export function MembersView({ members, duesByYear, years }: Readonly<{
  members: Member[];
  duesByYear: Record<number, YearDues>;
  years: number[];
}>) {
  return (
    <div>
      <AddMemberForm />
      <div className="simple-tbl" style={{ overflowX: 'auto' }}>
        <table className="dues" style={{ minWidth: 720 }}>
          <thead>
            <tr>
              <th style={{ minWidth: 240 }}>Member</th>
              <th>Unit</th>
              <th className="num">Member since</th>
              {years.map((y) => <th key={y} className="num">{y}</th>)}
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td><div className="mcell"><span className="mav">{initialsOf(m.name)}</span><div className="mname">{m.name}</div></div></td>
                <td className="text-cell">{m.unit}</td>
                <td className="date" style={{ textAlign: 'right' }}>{m.joinedYear}</td>
                {years.map((y) => {
                  const r = duesByYear[y]?.rows.find((x) => x.memberId === m.id);
                  const paid = r?.status === 'Paid';
                  return (
                    <td key={y} style={{ textAlign: 'right' }}>
                      <span className={'badge read ' + (paid ? 'paid' : 'unpaid')} style={{ fontSize: 10.5 }}>
                        <span className="d" />{paid ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
