import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

let poolInstance = null;

/**
 * Normalizes query results so both pg.Pool and PGlite behave identically.
 */
function createPgPool() {
  const pool = new Pool({
    connectionString: env.databaseUrl,
    ssl: env.isProd && env.databaseUrl.includes('sslmode=require')
      ? { rejectUnauthorized: false }
      : false,
    max: 15,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  pool.on('error', (err) => {
    console.error('[DB] Unexpected PostgreSQL pool error:', err.message);
  });

  return pool;
}

async function createPgliteAdapter() {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite(env.pgliteDataDir);
  await db.waitReady;

  return {
    async query(text, params = []) {
      return db.query(text, params);
    },
    async exec(sql) {
      return db.exec(sql);
    },
    async connect() {
      return {
        query: (text, params = []) => db.query(text, params),
        release: () => {},
      };
    },
    async end() {
      await db.close();
    },
    isPglite: true,
  };
}

export async function getPool() {
  if (poolInstance) return poolInstance;

  if (env.dbDriver === 'postgres' && env.databaseUrl) {
    try {
      poolInstance = createPgPool();
      // Testa a conexão
      await poolInstance.query('SELECT 1');
      return poolInstance;
    } catch (err) {
      throw new Error(
        `Falha ao conectar ao PostgreSQL: ${err.message}. ` +
        'Certifique-se de que o PostgreSQL esteja rodando e o DATABASE_URL esteja correto no .env.'
      );
    }
  }

  try {
    poolInstance = await createPgliteAdapter();
    return poolInstance;
  } catch (err) {
    throw new Error(
      'Não foi possível inicializar o banco de dados. ' +
      'Configure o PostgreSQL localmente e defina DATABASE_URL no arquivo .env. ' +
      'Exemplo: DATABASE_URL=postgresql://postgres:senha@localhost:5432/datapulse_finance'
    );
  }
}

export async function query(text, params = []) {
  const pool = await getPool();
  return pool.query(text, params);
}

export async function withTransaction(fn) {
  const pool = await getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}
