'use client';

import { useState } from 'react';
import { Icon } from '../../../components/Icon';
import { Sidebar, ConfirmDialog } from '@components';
import { useAction } from '@/hooks/use-action';
import { toggleDuesStatus } from '@/api/actions/dues/toggle-status';
import { editDuesCell } from '@/api/actions/dues/edit-cell';
import { addDuesRow } from '@/api/actions/dues/add-row';
import { addDuesColumn } from '@/api/actions/dues/add-column';
import { createDuesBook } from '@/api/actions/dues/create-book';
import { DuesView } from './DuesView';
import { ProjectsView, ProjectDetail } from './ProjectsView';
import { MembersView } from './MembersView';
import { ActivityView } from './ActivityView';
import { SettingsView } from './SettingsView';
import type { Member, Project, YearDues, ActivityEntry, DuesColumn, Role } from '@/types';
import type { orgs } from '@/db/schema';
import { duesBookRollover, fmtDate } from '@/lib/helpers';

type OrgRow = typeof orgs.$inferSelect;

export function AdminConsole({ role, slug, org, members, projects, duesYears, duesByYear, activity }: Readonly<{
  role: Role;
  slug: string;
  org: OrgRow;
  members: Member[];
  projects: Project[];
  duesYears: number[];
  duesByYear: Record<number, YearDues>;
  activity: ActivityEntry[];
}>) {
  const [nav, setNav] = useState('dues');
  const [year, setYear] = useState(duesYears[0] ?? new Date().getFullYear());
  const [openProject, setOpenProject] = useState<string | null>(null);
  const [confirmingNewBook, setConfirmingNewBook] = useState(false);
  const { run, isPending } = useAction();

  function toggleStatus(rowId: string) {
    run(() => toggleDuesStatus(year, { entryId: rowId }));
  }

  function editCell(rowId: string, key: string, value: string) {
    run(() => editDuesCell(year, { entryId: rowId, key, value }));
  }

  function addRow() {
    run(() => addDuesRow({ year }));
  }

  function addColumn(type: string) {
    run(() => addDuesColumn({ year, type: type as DuesColumn['type'] }));
  }

  function newBook() {
    setConfirmingNewBook(false);
    run(() => createDuesBook());
  }

  const { latestYear: latestDuesYear, nextYear: nextDuesYear, opensOn: newBookOpensOn, allowed: canCreateNewBook } = duesBookRollover(duesYears);

  const titleMap: Record<string, [string, string, string]> = {
    dues: ['Books', 'Annual Dues', 'Track who has paid their yearly dues, by year.'],
    projects: ['Records', 'Projects', 'Funds raised and spent on church projects.'],
    members: ['Roster', 'Members', 'The shared roster every book draws names from.'],
    activity: ['History', 'Activity', 'Every change, with who and when.'],
    settings: ['Manage', 'Settings', 'Organization details and the public portal.'],
  };
  const [crumb, title, sub] = titleMap[nav];
  const proj = openProject ? projects.find((p) => p.id === openProject) : null;
  const yearData: YearDues = duesByYear[year] ?? { rate: 0, columns: [], rows: [] };

  return (
    <div className="admin">
      <Sidebar
        nav={nav}
        setNav={setNav}
        setOpenProject={setOpenProject}
        slug={slug}
        orgName={org.name}
        treasurerName={org.treasurerName ?? ''}
        memberCount={members.length}
        projectCount={projects.length}
      />

      <main className="main">
        <div className="topbar">
          <div>
            <div className="crumb">{crumb}</div>
            <h1>{proj ? 'Projects' : title}</h1>
            <div className="h-sub">{sub}</div>
          </div>
          {nav === 'dues' && (
            <div style={{ display: 'flex', gap: 9 }}>
              <button
                className="tbtn primary"
                onClick={() => setConfirmingNewBook(true)}
                disabled={isPending || !canCreateNewBook}
                title={canCreateNewBook ? undefined : `Opens ${fmtDate(newBookOpensOn.toISOString())}`}
              >
                <Icon name="building" size={14} className="ic" /> New book
              </button>
            </div>
          )}
        </div>
        <ConfirmDialog
          open={confirmingNewBook}
          onOpenChange={setConfirmingNewBook}
          title={`Start the ${nextDuesYear} Dues book?`}
          description={`Columns and rate carry over from ${latestDuesYear}.`}
          confirmLabel="Start book"
          pendingLabel="Starting…"
          isPending={isPending}
          onConfirm={newBook}
        />
        <div className="main-scroll">
          {nav === 'dues' && (
            <DuesView
              yearData={yearData}
              years={duesYears}
              year={year}
              setYear={setYear}
              onToggleStatus={toggleStatus}
              onEditCell={editCell}
              onAddRow={addRow}
              onAddColumn={addColumn}
            />
          )}
          {nav === 'projects' && (proj
            ? <ProjectDetail project={proj} onBack={() => setOpenProject(null)} />
            : <ProjectsView projects={projects} onOpen={setOpenProject} />)}
          {nav === 'members' && <MembersView members={members} duesByYear={duesByYear} years={duesYears} />}
          {nav === 'activity' && <ActivityView activity={activity} />}
          {nav === 'settings' && <SettingsView role={role} org={org} defaultDuesRate={yearData.rate} slug={slug} />}
        </div>
      </main>
    </div>
  );
}
