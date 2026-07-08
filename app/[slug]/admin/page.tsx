import { redirect } from 'next/navigation';
import { AdminConsole } from './AdminConsole';
import { verifySession } from '@/lib/auth/dal';
import { getOrgBySlug } from '@/lib/orgs';
import { getMembers } from '@/lib/queries/members';
import { getProjects } from '@/lib/queries/projects';
import { getAllDuesByYear } from '@/lib/queries/dues';
import { getActivity } from '@/lib/queries/activity';
import { paths } from '@/lib/paths';

export default async function AdminPage({ params }: Readonly<{ params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const { role, orgId } = await verifySession();

  const org = await getOrgBySlug(slug);
  if (!org || org.id !== orgId) {
    redirect(paths.orgAdminLogin(slug));
  }

  const [members, projects, { years: duesYears, byYear: duesByYear }, activity] = await Promise.all([
    getMembers(orgId),
    getProjects(orgId),
    getAllDuesByYear(orgId),
    getActivity(orgId),
  ]);

  return (
    <div className="app">
      <AdminConsole
        role={role}
        slug={slug}
        org={org}
        members={members}
        projects={projects}
        duesYears={duesYears}
        duesByYear={duesByYear}
        activity={activity}
      />
    </div>
  );
}
