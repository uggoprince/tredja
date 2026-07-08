import { lookupInvite } from '@/api/actions/invites/lookup-invite';
import { AcceptInviteForm } from './AcceptInviteForm';

const MESSAGES: Record<'invalid' | 'expired' | 'used', string> = {
  invalid: 'This invite link is not valid.',
  expired: 'This invite link has expired.',
  used: 'This invite link has already been used.',
};

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const lookup = await lookupInvite(token);

  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="w-full max-w-80 flex flex-col gap-4 bg-(--surface) border border-(--line) rounded-lg p-6 shadow-(--shadow-card)">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted-foreground">Tredger</div>
          <h1 className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-(--ink)">Join organization</h1>
        </div>

        {lookup.status === 'valid' ? (
          <AcceptInviteForm token={token} />
        ) : (
          <p className="text-[13px] text-muted-foreground">{MESSAGES[lookup.status]}</p>
        )}
      </div>
    </div>
  );
}
