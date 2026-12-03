import app from './app.js';
import { env } from './config/env.js';
import { runMigrations } from './db/migrate.js';
import { seedDatabase } from './db/seed.js';
import { closePool } from './db/pool.js';
import { startSyncJob } from './jobs/syncQuotesJob.js';
import { ensureMarketCatalog } from './db/marketCatalog.js';

async function bootstrap() {
  try {
    await runMigrations();
    await seedDatabase();
    await ensureMarketCatalog();

    // Iniciar job de sincronização automática (apenas em produção/dev, não em teste)
    if (env.nodeEnv !== 'test') {
      startSyncJob();
    }

    const server = app.listen(env.port, () => {
      console.log(`[Data Plus API] Running on http://localhost:${env.port} (${env.nodeEnv}, driver=${env.dbDriver})`);
    });

    const shutdown = async () => {
      console.log('[Data Plus API] Shutting down gracefully...');
      server.close(async () => {
        await closePool();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[Data Plus API] Failed to start:', err);
    process.exit(1);
  }
}

bootstrap();
