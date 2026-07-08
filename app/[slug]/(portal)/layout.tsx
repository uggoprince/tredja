import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { getOrgBySlug } from '@/lib/orgs';

export default async function PortalLayout({
  children,
  params,
}: Readonly<{ children: React.ReactNode; params: Promise<{ slug: string }> }>) {
  const { slug } = await params;
  const org = await getOrgBySlug(slug);
  if (!org) notFound();

  return (
    <div className="h-full font-sans flex flex-col" style={{ background: 'radial-gradient(90% 120% at 100% 0%, var(--accent-bg), transparent 55%), radial-gradient(70% 100% at 0% 0%, color-mix(in srgb, var(--paid) 6%, transparent), transparent 50%), var(--paper)' }}>
      <Header slug={slug} orgName={org.name} orgTagline={org.tagline ?? ''} />
      <div className="flex-1 min-h-0 overflow-y-auto scroll-smooth">
        <div className="max-w-7xl mx-auto w-full flex flex-col min-h-full px-4 sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
}
