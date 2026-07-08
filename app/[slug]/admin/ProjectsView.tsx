'use client';

import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { Icon } from '../../../components/Icon';
import { Bar } from '../../../components/Bar';
import { AdminStatCard } from '../../../components/Card';
import { fmtDate, naira, pctOf, statusClass } from '@/lib/helpers';
import { Project } from '@/types';
import { FormField, FormRootError } from '@/components/auth/FormField';
import { Button } from '@/components/Button';
import { useCreateProjectForm } from '@/hooks/use-create-project-form';
import { useAddContributionForm } from '@/hooks/use-add-contribution-form';
import { useAddExpenseForm } from '@/hooks/use-add-expense-form';

function CreateProjectForm({ onDone }: Readonly<{ onDone: () => void }>) {
  const { form, submit, isPending } = useCreateProjectForm();

  return (
    <div className="block" style={{ padding: 16, marginBottom: 16 }}>
      <FormProvider {...form}>
        <form onSubmit={submit} className="flex flex-col gap-3" style={{ maxWidth: 480 }}>
          <FormField name="title" label="Project name" />
          <FormField name="summary" label="Short summary" />
          <FormField name="description" label="Description" />
          <FormField name="targetAmount" label="Target amount" type="number" valueAsNumber />
          <FormField name="startDate" label="Start date" type="date" />
          <FormRootError message={form.formState.errors.root?.message} />
          <div style={{ display: 'flex', gap: 8 }}>
            <Button type="submit" tbtnVariant="primary" isPending={isPending} pendingLabel="Creating…">
              Create project
            </Button>
            <Button type="button" tbtnVariant="ghost" onClick={onDone}>Cancel</Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}

export function ProjectsView({ projects, onOpen }: Readonly<{ projects: Project[]; onOpen: (id: string) => void }>) {
  const [creating, setCreating] = useState(false);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        {!creating && (
          <Button tbtnVariant="primary" onClick={() => setCreating(true)}>
            <Icon name="plus" size={14} className="ic" /> New project
          </Button>
        )}
      </div>
      {creating && <CreateProjectForm onDone={() => setCreating(false)} />}
      <div className="proj-grid">
        {projects.map((p) => {
          const pct = pctOf(p.raised, p.target);
          const done = p.status === 'Completed';
          return (
            <div className="pcard" key={p.id} onClick={() => onOpen(p.id)}>
              <div className="ptop">
                <div>
                  <div className="pname">{p.name}</div>
                  <div className="psum">{p.summary}</div>
                </div>
                <span className={'pstatus ' + statusClass(p.status)}>{p.status}</span>
              </div>
              <div className="progress">
                <div className="nums">
                  <span><span className="raised">{naira(p.raised)}</span> <span className="target">/ {naira(p.target)}</span></span>
                  <span className="pct">{pct}%</span>
                </div>
                <Bar pct={pct} done={done} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AddContributionForm({ projectId }: Readonly<{ projectId: string }>) {
  const { form, submit, isPending } = useAddContributionForm(projectId);
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3" style={{ margin: '10px 0' }}>
        <FormField name="who" label="Source" />
        <FormField name="amount" label="Amount" type="number" valueAsNumber />
        <FormField name="date" label="Date" type="date" />
        <Button type="submit" tbtnVariant="primary" isPending={isPending} pendingLabel="Adding…">Add contribution</Button>
        <FormRootError message={form.formState.errors.root?.message} />
      </form>
    </FormProvider>
  );
}

function AddExpenseForm({ projectId }: Readonly<{ projectId: string }>) {
  const { form, submit, isPending } = useAddExpenseForm(projectId);
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3" style={{ margin: '10px 0' }}>
        <FormField name="label" label="Item" />
        <FormField name="amount" label="Amount" type="number" valueAsNumber />
        <FormField name="date" label="Date" type="date" />
        <Button type="submit" tbtnVariant="primary" isPending={isPending} pendingLabel="Adding…">Add expense</Button>
        <FormRootError message={form.formState.errors.root?.message} />
      </form>
    </FormProvider>
  );
}

export function ProjectDetail({ project, onBack }: Readonly<{ project: Project; onBack: () => void }>) {
  const p = project;
  const pct = pctOf(p.raised, p.target);
  const totalIn = p.contributions.reduce((s, c) => s + c.amount, 0);
  const totalOut = p.expenses.reduce((s, e) => s + e.amount, 0);
  return (
    <div style={{ maxWidth: 760, paddingTop: 20 }}>
      <button className="pp-back" onClick={onBack} style={{ marginLeft: 0 }}><Icon name="chevL" size={15} /> All projects</button>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginTop: 8 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>{p.name}</h1>
          <p style={{ color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.55, marginTop: 10, maxWidth: 560 }}>{p.description}</p>
        </div>
        <span className={'pstatus ' + statusClass(p.status)}>{p.status}</span>
      </div>
      <div className="" style={{ gridTemplateColumns: 'repeat(3,1fr)', paddingTop: 22 }}>
        <AdminStatCard label="Raised" value={naira(p.raised)} sm valueColor="var(--paid-ink)">
          <Bar pct={pct} done={p.status === 'Completed'} />
        </AdminStatCard>
        <AdminStatCard label="Target" value={naira(p.target)} sm meta={`${pct}% funded`} />
        <AdminStatCard label="Balance on hand" value={naira(totalIn - totalOut)} sm meta={`in ${naira(totalIn)} · out ${naira(totalOut)}`} />
      </div>
      <div className="sec-head"><h2>Contributions</h2><span className="hint">{p.contributions.length} entries · {naira(totalIn)}</span></div>
      <AddContributionForm projectId={p.id} />
      <div className="simple-tbl">
        <table className="dues">
          <thead><tr><th style={{ minWidth: 240 }}>Source</th><th>Date</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {p.contributions.map((c, i) => (
              <tr key={i}>
                <td><div className="mcell"><span className="mav" style={{ background: 'var(--paid-bg)', color: 'var(--paid-ink)', borderColor: 'rgba(47,125,70,0.2)' }}>＋</span><div className="mname">{c.who}</div></div></td>
                <td className="date">{fmtDate(c.date)}</td>
                <td className="money" style={{ color: 'var(--paid-ink)' }}>{naira(c.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sec-head"><h2>Expenses</h2><span className="hint">{p.expenses.length} entries · {naira(totalOut)}</span></div>
      <AddExpenseForm projectId={p.id} />
      <div className="simple-tbl">
        <table className="dues">
          <thead><tr><th style={{ minWidth: 240 }}>Item</th><th>Date</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {p.expenses.length === 0 && <tr><td colSpan={3} style={{ color: 'var(--faint)', fontStyle: 'italic' }}>No expenses recorded yet.</td></tr>}
            {p.expenses.map((e, i) => (
              <tr key={i}>
                <td><div className="mcell"><span className="mav" style={{ background: 'var(--unpaid-bg)', color: 'var(--unpaid-ink)', borderColor: 'rgba(177,87,48,0.2)' }}>－</span><div className="mname">{e.label}</div></div></td>
                <td className="date">{fmtDate(e.date)}</td>
                <td className="money" style={{ color: 'var(--unpaid-ink)' }}>{naira(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
