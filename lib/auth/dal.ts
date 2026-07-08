import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { decrypt } from './jwt';
import { paths } from '@/lib/paths';

export const verifySession = cache(async () => {
  const cookie = (await cookies()).get('session')?.value;
  const session = await decrypt(cookie);

  if (!session?.adminId) {
    // No slug is known at this layer — this is a backstop for the rare case
    // proxy.ts's own cookie check doesn't already catch (e.g. a route added
    // under [slug] later that proxy's matcher doesn't cover).
    redirect(paths.adminOrgPicker());
  }

  return { isAuth: true, adminId: session.adminId, orgId: session.orgId, role: session.role };
});
