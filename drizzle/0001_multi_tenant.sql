-- ============================================================================
-- TALLY — 0001: multi-tenant accounts
--
-- Adds orgs + invites, scopes admins/members/projects/books/activity_log to an
-- org via org_id, and de-globalizes admins.username / projects.slug (both are
-- now unique per-org instead of unique across the whole database).
--
-- The single dev/test admin row from the previous pass is discarded rather
-- than backfilled — this is pre-launch, disposable seed data.
-- ============================================================================

-- 1. orgs replaces the settings singleton
create table orgs (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       citext not null,
  logo_url   text,
  currency   text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orgs_slug_key unique (slug)
);
create trigger trg_orgs_touch before update on orgs
  for each row execute function touch_updated_at();

drop table settings;

-- 2. discard the single dev/test admin row (pre-launch, disposable).
--    activity_log must be named too — TRUNCATE requires every table with a
--    referencing FK to be listed, regardless of its current row count.
truncate table activity_log, admins;

-- 3. admins: org_id + role, de-globalize username
alter table admins
  add column org_id uuid,
  add column role text not null;
alter table admins
  alter column org_id set not null,
  add constraint admins_org_id_fkey foreign key (org_id) references orgs(id) on delete cascade,
  add constraint admins_role_check check (role in ('owner', 'admin'));
alter table admins drop constraint admins_username_key;
alter table admins add constraint admins_org_id_username_key unique (org_id, username);

-- 4. members: org_id
alter table members add column org_id uuid;
alter table members
  alter column org_id set not null,
  add constraint members_org_id_fkey foreign key (org_id) references orgs(id) on delete cascade;
create index members_org_id_idx on members(org_id);

-- 5. projects: org_id, de-globalize slug
alter table projects add column org_id uuid;
alter table projects
  alter column org_id set not null,
  add constraint projects_org_id_fkey foreign key (org_id) references orgs(id) on delete cascade;
alter table projects drop constraint projects_slug_key;
alter table projects add constraint projects_org_id_slug_key unique (org_id, slug);

-- 6. books: org_id, re-scope the dues-per-year uniqueness
alter table books add column org_id uuid;
alter table books
  alter column org_id set not null,
  add constraint books_org_id_fkey foreign key (org_id) references orgs(id) on delete cascade;
drop index one_dues_book_per_year;
create unique index one_dues_book_per_year on books(org_id, year) where kind = 'dues';
-- separate general index: the partial index above only covers kind='dues' rows
-- and can't serve "all books for org X" lookups across project/generic books.
create index books_org_id_idx on books(org_id);

-- 7. activity_log: org_id
alter table activity_log add column org_id uuid;
alter table activity_log
  alter column org_id set not null,
  add constraint activity_log_org_id_fkey foreign key (org_id) references orgs(id) on delete cascade;
create index activity_log_org_id_idx on activity_log(org_id);

-- 8. invites — one-time join links. Tokens are stored hashed; the raw token
-- is shown to the owner exactly once (embedded in the copy-link URL) and
-- never persisted, same reasoning as password-reset tokens.
create table invites (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references orgs(id) on delete cascade,
  token_hash  text not null,
  role        text not null default 'admin' check (role in ('owner', 'admin')),
  invited_by  uuid references admins(id) on delete set null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  accepted_at timestamptz
);
create unique index invites_token_hash_key on invites(token_hash);
create index invites_org_id_idx on invites(org_id);
