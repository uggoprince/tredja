-- ============================================================================
-- TALLY — V1 schema (PostgreSQL / Neon)
--
-- Scope for V1:
--   * Everything free — no plans/billing.
--   * Single-tenant — ONE predefined admin, ONE dataset. No org layer, no RLS.
--   * Viewer path is fully PUBLIC, read-only. No visibility flags or tokens.
--   * Books are composed of BLOCKS (list | note | image). V1 implements 'list'.
--   * Every admin write is appended to activity_log.
--
-- Security model is therefore simple: reads are open to everyone; the app gates
-- all WRITES behind an admin session. No row-level security needed.
-- ============================================================================

create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists citext;     -- case-insensitive username/slug/email

-- ----------------------------------------------------------------------------
-- Admin: a single predefined account (seed one row). Password is hashed by the
-- app (bcrypt/argon2). Alternative: keep creds in env vars and skip this table.
-- ----------------------------------------------------------------------------
create table admins (
  id            uuid primary key default gen_random_uuid(),
  username      citext unique not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Portal branding / defaults (singleton row).
-- ----------------------------------------------------------------------------
create table settings (
  id         boolean primary key default true check (id),  -- forces a single row
  org_name   text not null default 'My Organization',
  logo_url   text,
  currency   text not null default 'NGN',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Roster: people being TRACKED. They never log in — reused across years/projects.
-- ----------------------------------------------------------------------------
create table members (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  phone      text,
  email      citext,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Projects (the info side). Money lives in a linked book (kind='project').
-- ----------------------------------------------------------------------------
create table projects (
  id            uuid primary key default gen_random_uuid(),
  slug          citext unique not null,
  title         text not null,
  description   text,
  status        text not null default 'planned'
                  check (status in ('planned','ongoing','completed','archived')),
  target_amount numeric(14,2),
  start_date    date,
  end_date      date,
  cover_url     text,
  created_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Book = a container shown on the portal: a year's dues, or a project's record.
-- ----------------------------------------------------------------------------
create table books (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null check (kind in ('dues','project','generic')),
  title      text not null,
  year       int,                                    -- set when kind='dues'
  project_id uuid references projects(id) on delete cascade,  -- set when kind='project'
  currency   text not null default 'NGN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'dues')    = (year is not null)),
  check ((kind = 'project') = (project_id is not null))
);
create unique index one_dues_book_per_year on books(year) where kind = 'dues';
create index on books(project_id) where project_id is not null;

-- ----------------------------------------------------------------------------
-- Blocks compose a book. V1 ships 'list'. 'note' and 'image' are ready to slot
-- in with NO schema change — their data just lives in `config`:
--   list  -> config: { "columns": [{ "id","name","type" }] }   (rows in entries)
--   note  -> config: { "text": "..." }                          (markdown)
--   image -> config: { "url": "...", "caption": "..." }
-- ----------------------------------------------------------------------------
create table book_blocks (
  id         uuid primary key default gen_random_uuid(),
  book_id    uuid not null references books(id) on delete cascade,
  type       text not null check (type in ('list','note','image')),
  position   int  not null default 0,
  config     jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on book_blocks(book_id);

-- ----------------------------------------------------------------------------
-- Entries = rows of a LIST block. The member's NAME comes from the join, not
-- from cells, so a rename in `members` propagates everywhere.
-- ----------------------------------------------------------------------------
create table entries (
  id         uuid primary key default gen_random_uuid(),
  block_id   uuid not null references book_blocks(id) on delete cascade,
  member_id  uuid references members(id) on delete set null,  -- nullable = ad-hoc
  cells      jsonb not null default '{}',          -- { "<columnId>": value }
  position   int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on entries(block_id);
create unique index one_row_per_member_per_block
  on entries(block_id, member_id) where member_id is not null;

-- Example: total a money column in a list block
--   select sum((cells->>'<columnId>')::numeric) from entries where block_id = $1;

-- ----------------------------------------------------------------------------
-- Activity history: every admin write is appended here (your audit feed).
-- ----------------------------------------------------------------------------
create table activity_log (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references admins(id) on delete set null,
  action      text not null,               -- 'book.create','entry.update','member.add',...
  target_type text,                         -- 'book'|'entry'|'member'|'project'|'block'
  target_id   uuid,
  summary     text,                         -- human line for the history feed
  meta        jsonb not null default '{}',  -- before/after, amounts, etc.
  created_at  timestamptz not null default now()
);
create index on activity_log(created_at desc);

-- ----------------------------------------------------------------------------
-- updated_at maintenance
-- ----------------------------------------------------------------------------
create or replace function touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create trigger trg_books_touch   before update on books       for each row execute function touch_updated_at();
create trigger trg_blocks_touch  before update on book_blocks for each row execute function touch_updated_at();
create trigger trg_entries_touch before update on entries     for each row execute function touch_updated_at();

-- ============================================================================
-- SEED (run once)
--   insert into settings (id) values (true);
--   insert into admins (username, password_hash) values ('admin', '<hash>');
--
-- AUTH: verify username + password against `admins`, then issue a signed cookie
-- / JWT. Protect every write route with it. Reads need no auth.
--
-- MULTI-TENANT LATER: if you open signups, every table gets an org_id back plus
-- the RLS policies from the earlier draft. Single-tenant now keeps V1 small.
-- ============================================================================
