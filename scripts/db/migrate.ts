import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';

// Files already applied by hand before this runner existed. Hardcoded on
// purpose rather than inferred from directory contents — inferring "whatever
// is in the folder right now" is only correct if this baseline is bootstrapped
// before any new migration file ships alongside it, which isn't guaranteed.
const BASELINE_ALREADY_APPLIED = ['0000_init.sql'];

const DRIZZLE_DIR = path.join(__dirname, '../../drizzle');

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    await client.query(`
      create table if not exists schema_migrations (
        id text primary key,
        applied_at timestamptz not null default now()
      )
    `);

    const { rows: bootstrapped } = await client.query('select count(*)::int as count from schema_migrations');
    if (bootstrapped[0].count === 0 && BASELINE_ALREADY_APPLIED.length > 0) {
      for (const name of BASELINE_ALREADY_APPLIED) {
        await client.query('insert into schema_migrations (id) values ($1)', [name]);
      }
      console.log(`Bootstrapped schema_migrations with baseline: ${BASELINE_ALREADY_APPLIED.join(', ')}`);
    }

    const files = readdirSync(DRIZZLE_DIR).filter((f) => f.endsWith('.sql')).sort((a, b) => a.localeCompare(b));
    const { rows: applied } = await client.query('select id from schema_migrations');
    const appliedSet = new Set(applied.map((r) => r.id));

    const pending = files.filter((f) => !appliedSet.has(f));
    if (pending.length === 0) {
      console.log('No pending migrations.');
      return;
    }

    for (const file of pending) {
      const sql = readFileSync(path.join(DRIZZLE_DIR, file), 'utf8');
      await client.query('begin');
      try {
        await client.query(sql);
        await client.query('insert into schema_migrations (id) values ($1)', [file]);
        await client.query('commit');
        console.log(`Applied ${file}`);
      } catch (err) {
        await client.query('rollback');
        throw err;
      }
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
