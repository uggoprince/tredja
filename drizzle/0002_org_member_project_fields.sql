-- ============================================================================
-- TALLY — 0002: org tagline/established/treasurer, member unit/joined year,
-- project summary
--
-- Additive-only. All new columns are nullable — existing orgs/members/projects
-- simply show these as unset until an admin fills them in via Settings, the
-- roster, or project creation. No backfill needed.
--
-- `raised` is deliberately NOT a column anywhere — it is computed at read
-- time by summing a project's contribution entries (see lib/queries/projects.ts).
-- `orgs.initials` is deliberately NOT a column — computed client-side via
-- initialsOf(org.name) (lib/helpers.ts).
-- ============================================================================

alter table orgs
  add column tagline           text,
  add column established_year integer,
  add column treasurer_name    text;

alter table members
  add column unit        text,
  add column joined_year integer;

alter table projects
  add column summary text;
