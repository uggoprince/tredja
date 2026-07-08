import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db, pool } from './client';
import { orgs, admins, members, books, bookBlocks, entries, projects, activityLog } from '../../db/schema';
import { slugify } from '../../lib/auth/slug';

const SLUG = process.env.SEED_ORG_SLUG ?? 'demo';
const ORG_NAME = process.env.SEED_ORG_NAME ?? 'Demo Org';
const USERNAME = process.env.SEED_ADMIN_USERNAME ?? 'owner';
const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'password123';

const ORG_TAGLINE = 'Ikoyi Assembly · Lagos';
const ORG_ESTABLISHED_YEAR = 2009;
const ORG_TREASURER_NAME = 'Adaeze Okonkwo';

const DUES_COLUMNS = [
  { key: 'member', label: 'Member', type: 'member', w: 220 },
  { key: 'amount', label: 'Dues', type: 'money', w: 140 },
  { key: 'status', label: 'Status', type: 'status', w: 130 },
  { key: 'paidOn', label: 'Paid on', type: 'date', w: 130 },
  { key: 'method', label: 'Method', type: 'text', w: 130 },
];

const DUES_RATE: Record<number, number> = { 2026: 18000, 2025: 15000, 2024: 12000 };

const SEED_MEMBERS = [
  { id: 'm1', name: 'Adaeze Okonkwo', unit: 'Choir', joinedYear: 2011 },
  { id: 'm2', name: 'Emeka Nwosu', unit: 'Ushering', joinedYear: 2013 },
  { id: 'm3', name: 'Folake Adeyemi', unit: 'Welfare', joinedYear: 2010 },
  { id: 'm4', name: 'Tunde Bakare', unit: 'Media', joinedYear: 2016 },
  { id: 'm5', name: 'Ngozi Eze', unit: 'Children', joinedYear: 2012 },
  { id: 'm6', name: 'Ibrahim Sule', unit: 'Security', joinedYear: 2018 },
  { id: 'm7', name: 'Chioma Okafor', unit: 'Choir', joinedYear: 2014 },
  { id: 'm8', name: 'Segun Olaniyi', unit: 'Ushering', joinedYear: 2009 },
  { id: 'm9', name: 'Blessing Udo', unit: 'Welfare', joinedYear: 2019 },
  { id: 'm10', name: 'David Achebe', unit: 'Media', joinedYear: 2020 },
  { id: 'm11', name: 'Funmi Alabi', unit: 'Children', joinedYear: 2015 },
  { id: 'm12', name: 'Kelechi Obi', unit: 'Choir', joinedYear: 2017 },
  { id: 'm13', name: 'Rita Mensah', unit: 'Protocol', joinedYear: 2021 },
  { id: 'm14', name: 'Yusuf Bello', unit: 'Security', joinedYear: 2013 },
  { id: 'm15', name: 'Patience Eze', unit: 'Welfare', joinedYear: 2022 },
  { id: 'm16', name: 'Gabriel Otu', unit: 'Media', joinedYear: 2018 },
] as const;

type DuesRowSeed = { memberId: string; year: number; paid: boolean; paidOn: string; method: string };

function row(memberId: string, year: number, paid: boolean, paidOn: string, method: string): DuesRowSeed {
  return { memberId, year, paid, paidOn, method };
}

const DUES_ROWS: Record<number, DuesRowSeed[]> = {
  2026: [
    row('m1', 2026, true, '2026-01-12', 'Transfer'),
    row('m2', 2026, true, '2026-01-19', 'Cash'),
    row('m3', 2026, true, '2026-02-02', 'Transfer'),
    row('m4', 2026, false, '', ''),
    row('m5', 2026, true, '2026-01-28', 'Transfer'),
    row('m6', 2026, false, '', ''),
    row('m7', 2026, true, '2026-02-15', 'Cash'),
    row('m8', 2026, true, '2026-01-08', 'Transfer'),
    row('m9', 2026, false, '', ''),
    row('m10', 2026, true, '2026-03-01', 'Transfer'),
    row('m11', 2026, false, '', ''),
    row('m12', 2026, true, '2026-02-22', 'Cash'),
    row('m13', 2026, false, '', ''),
    row('m14', 2026, true, '2026-01-31', 'Transfer'),
    row('m15', 2026, false, '', ''),
    row('m16', 2026, true, '2026-03-10', 'Transfer'),
  ],
  2025: [
    row('m1', 2025, true, '2025-01-10', 'Transfer'),
    row('m2', 2025, true, '2025-02-01', 'Cash'),
    row('m3', 2025, true, '2025-01-22', 'Transfer'),
    row('m4', 2025, true, '2025-04-12', 'Cash'),
    row('m5', 2025, true, '2025-01-18', 'Transfer'),
    row('m6', 2025, true, '2025-03-30', 'Cash'),
    row('m7', 2025, true, '2025-02-11', 'Transfer'),
    row('m8', 2025, true, '2025-01-05', 'Transfer'),
    row('m9', 2025, false, '', ''),
    row('m10', 2025, true, '2025-02-28', 'Transfer'),
    row('m11', 2025, true, '2025-05-09', 'Cash'),
    row('m12', 2025, true, '2025-02-19', 'Cash'),
    row('m13', 2025, true, '2025-06-01', 'Transfer'),
    row('m14', 2025, true, '2025-01-25', 'Transfer'),
    row('m15', 2025, false, '', ''),
    row('m16', 2025, true, '2025-03-15', 'Transfer'),
  ],
  2024: [
    row('m1', 2024, true, '2024-01-14', 'Transfer'),
    row('m2', 2024, true, '2024-02-03', 'Cash'),
    row('m3', 2024, true, '2024-01-29', 'Transfer'),
    row('m4', 2024, true, '2024-03-22', 'Cash'),
    row('m5', 2024, true, '2024-01-20', 'Transfer'),
    row('m6', 2024, true, '2024-04-05', 'Cash'),
    row('m7', 2024, true, '2024-02-16', 'Transfer'),
    row('m8', 2024, true, '2024-01-07', 'Transfer'),
    row('m9', 2024, true, '2024-06-11', 'Cash'),
    row('m10', 2024, true, '2024-02-25', 'Transfer'),
    row('m11', 2024, true, '2024-05-18', 'Cash'),
    row('m12', 2024, true, '2024-02-12', 'Cash'),
    row('m13', 2024, true, '2024-07-02', 'Transfer'),
    row('m14', 2024, true, '2024-01-30', 'Transfer'),
    row('m15', 2024, true, '2024-08-09', 'Cash'),
    row('m16', 2024, true, '2024-03-19', 'Transfer'),
  ],
};

const DUES_YEARS = [2026, 2025, 2024];

const LABEL_TO_STATUS = { Planned: 'planned', Active: 'ongoing', Completed: 'completed', Archived: 'archived' } as const;

const SEED_PROJECTS = [
  {
    id: 'p1',
    name: 'New Auditorium Roof',
    status: 'Active' as const,
    target: 4500000,
    summary: 'Replacing the leaking roof over the main auditorium before the rainy season.',
    description: 'The auditorium roof has developed persistent leaks that disrupt services during heavy rain. This project covers new trusses, aluminium long-span sheets, and labour. Work is phased so services continue uninterrupted.',
    started: '2026-01-15',
    contributions: [
      { who: 'Harvest Offering', amount: 1200000, date: '2026-01-20' },
      { who: 'Adaeze Okonkwo', amount: 250000, date: '2026-01-22' },
      { who: 'Anonymous', amount: 500000, date: '2026-02-04' },
      { who: "Men's Fellowship", amount: 420000, date: '2026-02-18' },
      { who: 'Segun Olaniyi', amount: 100000, date: '2026-02-26' },
      { who: "Women's Guild", amount: 400000, date: '2026-03-09' },
    ],
    expenses: [
      { label: 'Aluminium long-span sheets', amount: 980000, date: '2026-02-10' },
      { label: 'Roofing trusses & wood', amount: 540000, date: '2026-02-12' },
      { label: 'Carpentry labour (phase 1)', amount: 300000, date: '2026-02-20' },
    ],
  },
  {
    id: 'p2',
    name: 'Backup Generator (40kVA)',
    status: 'Active' as const,
    target: 2200000,
    summary: 'A reliable generator so power outages no longer interrupt services.',
    description: 'Frequent grid outages affect sound, lighting and the children\'s church. This fund covers a 40kVA generator, a canopy enclosure, and the first year of servicing.',
    started: '2026-02-01',
    contributions: [
      { who: 'Tunde Bakare', amount: 300000, date: '2026-02-05' },
      { who: 'Thanksgiving Service', amount: 640000, date: '2026-02-23' },
      { who: 'Emeka Nwosu', amount: 150000, date: '2026-03-02' },
      { who: 'Anonymous', amount: 550000, date: '2026-03-12' },
    ],
    expenses: [
      { label: 'Deposit — generator supplier', amount: 800000, date: '2026-03-04' },
    ],
  },
  {
    id: 'p3',
    name: "Children's Church Renovation",
    status: 'Completed' as const,
    target: 1500000,
    summary: "Repainted, re-tiled and furnished the children's wing.",
    description: "A full refresh of the children's church: new floor tiles, child-safe paint, ceiling fans and play furniture. Completed and commissioned in December.",
    started: '2025-09-01',
    contributions: [
      { who: "Children's Harvest", amount: 700000, date: '2025-09-15' },
      { who: 'Funmi Alabi', amount: 200000, date: '2025-10-01' },
      { who: "Women's Guild", amount: 350000, date: '2025-10-20' },
      { who: 'Anonymous', amount: 250000, date: '2025-11-08' },
    ],
    expenses: [
      { label: 'Floor tiles & cement', amount: 420000, date: '2025-10-05' },
      { label: 'Paint & labour', amount: 380000, date: '2025-10-18' },
      { label: 'Ceiling fans (x6)', amount: 240000, date: '2025-11-02' },
      { label: 'Tables, chairs & mats', amount: 460000, date: '2025-11-22' },
    ],
  },
  {
    id: 'p4',
    name: 'Community Outreach 2026',
    status: 'Planned' as const,
    target: 800000,
    summary: 'Food, medical check-ups and supplies for the Makoko outreach.',
    description: 'An annual outreach providing food parcels, free blood-pressure and malaria checks, and school supplies for children in the Makoko community.',
    started: '2026-03-01',
    contributions: [
      { who: 'Welfare Unit', amount: 120000, date: '2026-03-05' },
      { who: 'Blessing Udo', amount: 60000, date: '2026-03-11' },
    ],
    expenses: [] as { label: string; amount: number; date: string }[],
  },
];

async function main() {
  const [existing] = await db.select().from(orgs).where(eq(orgs.slug, SLUG)).limit(1);
  if (existing) {
    console.log(`Demo org "${SLUG}" already exists — left untouched. Visit /${SLUG}.`);
    return;
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  await db.transaction(async (tx) => {
    const [org] = await tx.insert(orgs).values({
      name: ORG_NAME,
      slug: SLUG,
      tagline: ORG_TAGLINE,
      establishedYear: ORG_ESTABLISHED_YEAR,
      treasurerName: ORG_TREASURER_NAME,
    }).returning({ id: orgs.id });

    const [admin] = await tx.insert(admins).values({
      orgId: org.id,
      username: USERNAME,
      passwordHash,
      role: 'owner',
    }).returning({ id: admins.id });

    // Members — keep a local-id → uuid map to wire up entries/activity below.
    const memberIdByLocalId: Record<string, string> = {};
    for (const m of SEED_MEMBERS) {
      const [inserted] = await tx.insert(members).values({
        orgId: org.id,
        fullName: m.name,
        unit: m.unit,
        joinedYear: m.joinedYear,
      }).returning({ id: members.id });
      memberIdByLocalId[m.id] = inserted.id;
    }

    // Dues books — one per year, each with its own column config + entries.
    const duesBookIdByYear: Record<number, string> = {};
    for (const year of DUES_YEARS) {
      const [book] = await tx.insert(books).values({
        orgId: org.id,
        kind: 'dues',
        title: `${year} Dues`,
        year,
      }).returning({ id: books.id });
      duesBookIdByYear[year] = book.id;

      const [block] = await tx.insert(bookBlocks).values({
        bookId: book.id,
        type: 'list',
        position: 0,
        config: { columns: DUES_COLUMNS, defaultRate: DUES_RATE[year] },
      }).returning({ id: bookBlocks.id });

      for (const r of DUES_ROWS[year]) {
        await tx.insert(entries).values({
          blockId: block.id,
          memberId: memberIdByLocalId[r.memberId],
          cells: {
            amount: DUES_RATE[year],
            status: r.paid ? 'Paid' : 'Unpaid',
            paidOn: r.paid ? r.paidOn : '',
            method: r.paid ? r.method : '',
          },
        });
      }
    }

    // Projects — one book per project, with contributions + expenses blocks.
    const projectIdByLocalId: Record<string, string> = {};
    for (const p of SEED_PROJECTS) {
      const [project] = await tx.insert(projects).values({
        orgId: org.id,
        slug: slugify(p.name),
        title: p.name,
        summary: p.summary,
        description: p.description,
        status: LABEL_TO_STATUS[p.status],
        targetAmount: p.target.toString(),
        startDate: p.started,
      }).returning({ id: projects.id });
      projectIdByLocalId[p.id] = project.id;

      const [book] = await tx.insert(books).values({
        orgId: org.id,
        kind: 'project',
        title: p.name,
        projectId: project.id,
      }).returning({ id: books.id });

      const [contribBlock] = await tx.insert(bookBlocks).values({
        bookId: book.id,
        type: 'list',
        position: 0,
        config: {
          role: 'contributions',
          columns: [
            { key: 'who', label: 'Source', type: 'text' },
            { key: 'amount', label: 'Amount', type: 'money' },
            { key: 'date', label: 'Date', type: 'date' },
          ],
        },
      }).returning({ id: bookBlocks.id });

      const [expenseBlock] = await tx.insert(bookBlocks).values({
        bookId: book.id,
        type: 'list',
        position: 1,
        config: {
          role: 'expenses',
          columns: [
            { key: 'label', label: 'Item', type: 'text' },
            { key: 'amount', label: 'Amount', type: 'money' },
            { key: 'date', label: 'Date', type: 'date' },
          ],
        },
      }).returning({ id: bookBlocks.id });

      for (const c of p.contributions) {
        await tx.insert(entries).values({ blockId: contribBlock.id, cells: c });
      }
      for (const e of p.expenses) {
        await tx.insert(entries).values({ blockId: expenseBlock.id, cells: e });
      }
    }

    // Activity log — reproduces the original demo feed.
    const activityRows: {
      action: string;
      targetType: 'member' | 'project' | 'book';
      targetId: string;
      summary: string;
      amount: number | null;
      createdAt: string;
    }[] = [
      { action: 'marked', targetType: 'member', targetId: memberIdByLocalId.m16, summary: 'Paid · 2026 Dues', amount: 18000, createdAt: '2026-03-10T09:24:00' },
      { action: 'added contribution', targetType: 'project', targetId: projectIdByLocalId.p1, summary: "Women's Guild", amount: 400000, createdAt: '2026-03-09T16:02:00' },
      { action: 'marked', targetType: 'member', targetId: memberIdByLocalId.m12, summary: 'Paid · 2026 Dues', amount: 18000, createdAt: '2026-02-22T11:40:00' },
      { action: 'recorded expense', targetType: 'project', targetId: projectIdByLocalId.p2, summary: 'Deposit — generator supplier', amount: 800000, createdAt: '2026-03-04T14:15:00' },
      { action: 'added member', targetType: 'member', targetId: memberIdByLocalId.m15, summary: 'Welfare unit', amount: null, createdAt: '2026-02-19T10:05:00' },
      { action: 'added column', targetType: 'book', targetId: duesBookIdByYear[2026], summary: 'Method (text)', amount: null, createdAt: '2026-01-31T08:50:00' },
      { action: 'marked', targetType: 'member', targetId: memberIdByLocalId.m7, summary: 'Paid · 2026 Dues', amount: 18000, createdAt: '2026-02-15T13:30:00' },
      { action: 'created book', targetType: 'book', targetId: duesBookIdByYear[2026], summary: '16 members', amount: null, createdAt: '2026-01-04T09:00:00' },
    ];

    for (const a of activityRows) {
      await tx.insert(activityLog).values({
        orgId: org.id,
        adminId: admin.id,
        action: a.action,
        targetType: a.targetType,
        targetId: a.targetId,
        summary: a.summary,
        meta: { amount: a.amount },
        createdAt: a.createdAt,
      });
    }
  });

  console.log(`Seeded demo org "${ORG_NAME}" — visit /${SLUG}`);
  console.log(`Admin sign in: org "${SLUG}", username "${USERNAME}", password "${PASSWORD}"`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
