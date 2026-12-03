import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

let poolInstance = null;

/**
 * Normalizes query results so both pg.Pool and PGlite behave identically.
 */
function shouldUseSsl(url) {
  if (process.env.DATABASE_SSL === 'false') return false;
  if (process.env.DATABASE_SSL === 'true') return { rejectUnauthorized: false };
  if (url.includes('sslmode=require')) return { rejectUnauthorized: false };
  if (env.isProd && !url.includes('localhost') && !url.includes('127.0.0.1') && !url.includes('.internal')) {
    return { rejectUnauthorized: false };
  }
  return false;
}

function createPgPool() {
  const pool = new Pool({
    connectionString: env.databaseUrl,
    ssl: shouldUseSsl(env.databaseUrl),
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
  let db;
  try {
    db = new PGlite(env.pgliteDataDir);
    await db.waitReady;
  } catch (err) {
    if (env.pgliteDataDir === 'memory://') throw err;
    console.warn(`[DB] Falha ao inicializar PGlite em ${env.pgliteDataDir} (${err.message}). Usando PGlite em memória.`);
    db = new PGlite('memory://');
    await db.waitReady;
  }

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
    let pgPool = null;
    try {
      pgPool = createPgPool();
      // Testa a conexão
      await pgPool.query('SELECT 1');
      poolInstance = pgPool;
      return poolInstance;
    } catch (err) {
      if (pgPool) {
        await pgPool.end().catch(() => {});
      }
      if (env.isProd || process.env.DB_DRIVER === 'postgres') {
        throw new Error(
          `Falha ao conectar ao PostgreSQL: ${err.message}. ` +
          'Certifique-se de que o PostgreSQL esteja rodando e o DATABASE_URL esteja correto no .env.'
        );
      }
      console.warn(`[DB] PostgreSQL indisponível (${err.message}). Usando PGlite local em ${env.pgliteDataDir}.`);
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
