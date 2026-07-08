'use client';

import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { naira } from '@/lib/helpers';
import { Icon } from '../../../components/Icon';
import { createInvite } from '@/api/actions/invites/create-invite';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useUpdateOrgForm } from '@/hooks/use-update-org-form';
import type { Role } from '@/types';
import type { orgs } from '@/db/schema';

type OrgRow = typeof orgs.$inferSelect;

function InvitePanel() {
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleGenerate() {
    setPending(true);
    setError(null);
    const result = await createInvite();
    setPending(false);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setLink(window.location.origin + result.url);
  }

  return (
    <div style={{ maxWidth: 560, marginTop: 28 }}>
      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>Team</div>
      <p style={{ fontSize: 12.5, color: 'var(--muted-foreground)', marginBottom: 12 }}>
        Generate a one-time link to invite someone else as an admin. It expires in 7 days or after first use.
      </p>
      <button className="tbtn" onClick={handleGenerate} disabled={pending}>
        <Icon name="link" size={14} className="ic" /> {pending ? 'Generating…' : 'Generate invite link'}
      </button>
      {link && (
        <div
          style={{
            marginTop: 12, padding: '10px 14px', borderRadius: 8,
            border: '1px dashed var(--line-strong)', background: 'var(--surface)',
            fontFamily: 'var(--font-mono)', fontSize: 12.5, wordBreak: 'break-all',
          }}
        >
          {link}
        </div>
      )}
      {error && (
        <p style={{ marginTop: 10, fontSize: 12.5, color: 'var(--unpaid-ink)' }}>{error}</p>
      )}
    </div>
  );
}

function EditOrgForm({ org }: Readonly<{ org: OrgRow }>) {
  const { form, submit, isPending } = useUpdateOrgForm({
    name: org.name,
    tagline: org.tagline ?? '',
    establishedYear: org.establishedYear,
    treasurerName: org.treasurerName ?? '',
    currency: org.currency,
  });

  return (
    <div style={{ maxWidth: 560, marginTop: 28 }}>
      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>Organization details</div>
      <FormProvider {...form}>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <FormField name="name" label="Organization name" />
          <FormField name="tagline" label="Tagline" />
          <FormField
            name="establishedYear"
            label="Established year"
            type="number"
            setValueAs={(v) => (v === '' ? null : Number(v))}
          />
          <FormField name="treasurerName" label="Treasurer" />
          <FormField name="currency" label="Currency code" />
          <FormRootError message={form.formState.errors.root?.message} />
          <Button type="submit" tbtnVariant="primary" className="justify-center w-fit" isPending={isPending} pendingLabel="Saving…">
            Save changes
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}

export function SettingsView({ role, org, defaultDuesRate, slug }: Readonly<{
  role: Role;
  org: OrgRow;
  defaultDuesRate: number;
  slug: string;
}>) {
  const rows = [
    ['Organization name', org.name],
    ['Public portal link', `${slug}.tredger.ng`],
    ['Currency', org.currency],
    ['Default annual dues', naira(defaultDuesRate)],
    ['Treasurer', org.treasurerName || '—'],
  ];
  return (
    <div style={{ maxWidth: 560, paddingTop: 20 }}>
      <div className="simple-tbl" style={{ marginTop: 0 }}>
        <table className="dues">
          <tbody>
            {rows.map(([k, v], i) => (
              <tr key={i}>
                <td className="text-cell" style={{ width: 200, color: 'var(--muted)' }}>{k}</td>
                <td style={{ fontWeight: 500 }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <button className="tbtn"><Icon name="external" size={14} className="ic" /> Open public portal</button>
        <button className="tbtn ghost"><Icon name="link" size={14} className="ic" /> Copy share link</button>
      </div>

      {role === 'owner' && <EditOrgForm org={org} />}
      {role === 'owner' && <InvitePanel />}
    </div>
  );
}
