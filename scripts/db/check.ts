import { sql } from 'drizzle-orm';
import { db, pool } from './client';

const TABLES = [
  'orgs', 'admins', 'invites', 'members', 'projects', 'books', 'book_blocks', 'entries', 'activity_log',
] as const;

async function main() {
  await db.execute(sql`select 1`);
  console.log('Connected to Neon.\n');

  for (const table of TABLES) {
    const result = await db.execute<{ count: number }>(sql`select count(*)::int as count from ${sql.identifier(table)}`);
    console.log(`${table.padEnd(14)} ${result.rows[0].count}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
