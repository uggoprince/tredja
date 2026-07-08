import { relations } from 'drizzle-orm/relations';
import { orgs, projects, books, bookBlocks, entries, members, admins, activityLog, invites } from './schema';

export const projectsRelations = relations(projects, ({ one, many }) => ({
  org: one(orgs, {
    fields: [projects.orgId],
    references: [orgs.id],
  }),
  books: many(books),
}));

export const orgsRelations = relations(orgs, ({ many }) => ({
  projects: many(projects),
  books: many(books),
  admins: many(admins),
  members: many(members),
  activityLogs: many(activityLog),
  invites: many(invites),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  project: one(projects, {
    fields: [books.projectId],
    references: [projects.id],
  }),
  org: one(orgs, {
    fields: [books.orgId],
    references: [orgs.id],
  }),
  bookBlocks: many(bookBlocks),
}));

export const bookBlocksRelations = relations(bookBlocks, ({ one, many }) => ({
  book: one(books, {
    fields: [bookBlocks.bookId],
    references: [books.id],
  }),
  entries: many(entries),
}));

export const entriesRelations = relations(entries, ({ one }) => ({
  bookBlock: one(bookBlocks, {
    fields: [entries.blockId],
    references: [bookBlocks.id],
  }),
  member: one(members, {
    fields: [entries.memberId],
    references: [members.id],
  }),
}));

export const membersRelations = relations(members, ({ one, many }) => ({
  entries: many(entries),
  org: one(orgs, {
    fields: [members.orgId],
    references: [orgs.id],
  }),
}));

export const adminsRelations = relations(admins, ({ one, many }) => ({
  org: one(orgs, {
    fields: [admins.orgId],
    references: [orgs.id],
  }),
  activityLogs: many(activityLog),
  invites: many(invites),
}));

export const activityLogRelations = relations(activityLog, ({ one }) => ({
  admin: one(admins, {
    fields: [activityLog.adminId],
    references: [admins.id],
  }),
  org: one(orgs, {
    fields: [activityLog.orgId],
    references: [orgs.id],
  }),
}));

export const invitesRelations = relations(invites, ({ one }) => ({
  org: one(orgs, {
    fields: [invites.orgId],
    references: [orgs.id],
  }),
  admin: one(admins, {
    fields: [invites.invitedBy],
    references: [admins.id],
  }),
}));
