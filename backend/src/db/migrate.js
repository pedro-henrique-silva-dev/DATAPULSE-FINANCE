import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPool, query, closePool } from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

export async function runMigrations() {
  const pool = await getPool();

  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = (await fs.readdir(MIGRATIONS_DIR))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const { rows: appliedRows } = await query('SELECT filename FROM schema_migrations');
  const applied = new Set(appliedRows.map((r) => r.filename));

  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), 'utf8');
    if (pool.isPglite && typeof pool.exec === 'function') {
      await pool.exec(sql);
    } else {
      await query(sql);
    }
    await query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
    count += 1;
  }

  return count;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then((count) => {
      console.log(`[Migrate] Applied ${count} migration(s).`);
      return closePool();
    })
    .catch((err) => {
      console.error('[Migrate] Failed:', err);
      process.exit(1);
    });
}
