import {
  pgTable, check, boolean, text, timestamp, unique, uuid, numeric, date,
  index, uniqueIndex, foreignKey, integer, jsonb, customType,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// citext columns (case-insensitive text) — used for username/slug/email uniqueness.
const citext = customType<{ data: string }>({
  dataType() {
    return 'citext';
  },
});

export const orgs = pgTable('orgs', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  name: text().notNull(),
  slug: citext('slug').notNull(),
  tagline: text(),
  establishedYear: integer('established_year'),
  treasurerName: text('treasurer_name'),
  logoUrl: text('logo_url'),
  currency: text().default('NGN').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  unique('orgs_slug_key').on(table.slug),
]);

export const projects = pgTable('projects', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  slug: citext('slug').notNull(),
  title: text().notNull(),
  summary: text(),
  description: text(),
  status: text().default('planned').notNull(),
  targetAmount: numeric('target_amount', { precision: 14, scale: 2 }),
  startDate: date('start_date'),
  endDate: date('end_date'),
  coverUrl: text('cover_url'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'projects_org_id_fkey',
  }).onDelete('cascade'),
  unique('projects_org_id_slug_key').on(table.orgId, table.slug),
  check('projects_status_check', sql`status = ANY (ARRAY['planned'::text, 'ongoing'::text, 'completed'::text, 'archived'::text])`),
]);

export const books = pgTable('books', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  kind: text().notNull(),
  title: text().notNull(),
  year: integer(),
  projectId: uuid('project_id'),
  currency: text().default('NGN').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('books_org_id_idx').using('btree', table.orgId.asc().nullsLast().op('uuid_ops')),
  index('books_project_id_idx').using('btree', table.projectId.asc().nullsLast().op('uuid_ops')).where(sql`(project_id IS NOT NULL)`),
  uniqueIndex('one_dues_book_per_year').using('btree', table.orgId.asc().nullsLast().op('uuid_ops'), table.year.asc().nullsLast().op('int4_ops')).where(sql`(kind = 'dues'::text)`),
  foreignKey({
    columns: [table.projectId],
    foreignColumns: [projects.id],
    name: 'books_project_id_fkey',
  }).onDelete('cascade'),
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'books_org_id_fkey',
  }).onDelete('cascade'),
  check('books_kind_check', sql`kind = ANY (ARRAY['dues'::text, 'project'::text, 'generic'::text])`),
  check('books_check', sql`(kind = 'dues'::text) = (year IS NOT NULL)`),
  check('books_check1', sql`(kind = 'project'::text) = (project_id IS NOT NULL)`),
]);

export const bookBlocks = pgTable('book_blocks', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  bookId: uuid('book_id').notNull(),
  type: text().notNull(),
  position: integer().default(0).notNull(),
  config: jsonb().default({}).notNull().$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('book_blocks_book_id_idx').using('btree', table.bookId.asc().nullsLast().op('uuid_ops')),
  foreignKey({
    columns: [table.bookId],
    foreignColumns: [books.id],
    name: 'book_blocks_book_id_fkey',
  }).onDelete('cascade'),
  check('book_blocks_type_check', sql`type = ANY (ARRAY['list'::text, 'note'::text, 'image'::text])`),
]);

export const entries = pgTable('entries', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  blockId: uuid('block_id').notNull(),
  memberId: uuid('member_id'),
  cells: jsonb().default({}).notNull().$type<Record<string, string | number>>(),
  position: integer().default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('entries_block_id_idx').using('btree', table.blockId.asc().nullsLast().op('uuid_ops')),
  uniqueIndex('one_row_per_member_per_block').using('btree', table.blockId.asc().nullsLast().op('uuid_ops'), table.memberId.asc().nullsLast().op('uuid_ops')).where(sql`(member_id IS NOT NULL)`),
  foreignKey({
    columns: [table.blockId],
    foreignColumns: [bookBlocks.id],
    name: 'entries_block_id_fkey',
  }).onDelete('cascade'),
  foreignKey({
    columns: [table.memberId],
    foreignColumns: [members.id],
    name: 'entries_member_id_fkey',
  }).onDelete('set null'),
]);

export const members = pgTable('members', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  fullName: text('full_name').notNull(),
  unit: text(),
  joinedYear: integer('joined_year'),
  phone: text(),
  email: citext('email'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('members_org_id_idx').using('btree', table.orgId.asc().nullsLast().op('uuid_ops')),
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'members_org_id_fkey',
  }).onDelete('cascade'),
]);

export const admins = pgTable('admins', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  username: citext('username').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text().notNull().$type<'owner' | 'admin'>(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'admins_org_id_fkey',
  }).onDelete('cascade'),
  unique('admins_org_id_username_key').on(table.orgId, table.username),
  check('admins_role_check', sql`role = ANY (ARRAY['owner'::text, 'admin'::text])`),
]);

export const activityLog = pgTable('activity_log', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  adminId: uuid('admin_id'),
  action: text().notNull(),
  targetType: text('target_type'),
  targetId: uuid('target_id'),
  summary: text(),
  meta: jsonb().default({}).notNull().$type<{ amount?: number | null }>(),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('activity_log_created_at_idx').using('btree', table.createdAt.desc().nullsFirst().op('timestamptz_ops')),
  index('activity_log_org_id_idx').using('btree', table.orgId.asc().nullsLast().op('uuid_ops')),
  foreignKey({
    columns: [table.adminId],
    foreignColumns: [admins.id],
    name: 'activity_log_admin_id_fkey',
  }).onDelete('set null'),
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'activity_log_org_id_fkey',
  }).onDelete('cascade'),
]);

export const invites = pgTable('invites', {
  id: uuid().defaultRandom().primaryKey().notNull(),
  orgId: uuid('org_id').notNull(),
  tokenHash: text('token_hash').notNull(),
  role: text().default('admin').notNull().$type<'owner' | 'admin'>(),
  invitedBy: uuid('invited_by'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'string' }).notNull(),
  acceptedAt: timestamp('accepted_at', { withTimezone: true, mode: 'string' }),
}, (table) => [
  index('invites_org_id_idx').using('btree', table.orgId.asc().nullsLast().op('uuid_ops')),
  uniqueIndex('invites_token_hash_key').using('btree', table.tokenHash.asc().nullsLast().op('text_ops')),
  foreignKey({
    columns: [table.orgId],
    foreignColumns: [orgs.id],
    name: 'invites_org_id_fkey',
  }).onDelete('cascade'),
  foreignKey({
    columns: [table.invitedBy],
    foreignColumns: [admins.id],
    name: 'invites_invited_by_fkey',
  }).onDelete('set null'),
  check('invites_role_check', sql`role = ANY (ARRAY['owner'::text, 'admin'::text])`),
]);
