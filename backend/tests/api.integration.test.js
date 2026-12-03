import { test, describe, before, after } from 'node:test';
import { strict as assert } from 'node:assert';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_DATA_DIR = 'memory://';

const { authService } = await import('../src/services/auth.service.js');
const { marketService } = await import('../src/services/marketService.js');
const { watchlistService } = await import('../src/services/watchlistService.js');
const { portfolioService } = await import('../src/services/portfolioService.js');
const { verifyAccessToken } = await import('../src/utils/jwt.js');
const { runMigrations } = await import('../src/db/migrate.js');
const { seedDatabase } = await import('../src/db/seed.js');
const { ensureMarketCatalog } = await import('../src/db/marketCatalog.js');
const { closePool } = await import('../src/db/pool.js');

describe('Integracao - Auth, Mercado, Watchlist e Carteira', () => {
  let userId = null;

  before(async () => {
    await runMigrations();
    await seedDatabase();
    await ensureMarketCatalog();
  });

  after(async () => {
    await closePool();
  });

  test('login deve autenticar usuario seed e emitir accessToken valido', async () => {
    const result = await authService.login({
      email: 'admin@dataplus.io',
      password: 'Admin@123',
      ipAddress: '127.0.0.1',
    });

    assert.ok(result.accessToken);
    assert.strictEqual(result.user.email, 'admin@dataplus.io');
    const decoded = verifyAccessToken(result.accessToken);
    assert.strictEqual(decoded.sub, result.user.id);
    userId = result.user.id;
  });

  test('catalogo inicial deve possuir cotacoes dos 5 ativos B3', async () => {
    const quotes = await marketService.getLatestQuotes();
    assert.ok(Array.isArray(quotes));
    assert.ok(quotes.length >= 5);
    assert.ok(quotes.some((q) => q.symbol === 'PETR4.SA'));
  });

  test('Watchlist: criar, adicionar ativo idempotente e remover', async () => {
    const created = await watchlistService.create(userId, { name: 'B3 Principais' });
    assert.ok(created.id);

    const added1 = await watchlistService.addAsset(userId, created.id, 'PETR4.SA');
    assert.strictEqual(added1.length, 1);

    const added2 = await watchlistService.addAsset(userId, created.id, 'PETR4.SA');
    assert.strictEqual(added2.length, 1);

    const removed = await watchlistService.removeAsset(userId, created.id, 'PETR4.SA');
    assert.strictEqual(removed.length, 0);
  });

  test('Carteira Virtual: criar, alocar ativo, calcular resumo e remover', async () => {
    const created = await portfolioService.createPortfolio(userId, { name: 'Carteira Simulada' });
    assert.ok(created.id);

    const portfolio = await portfolioService.addAssetToPortfolio(userId, created.id, {
      assetSymbol: 'PETR4.SA',
      quantity: 100,
      purchasePrice: 32.5,
    });
    assert.strictEqual(portfolio.summary.assetCount, 1);
    assert.strictEqual(portfolio.summary.totalInvested, 3250);
    assert.ok(portfolio.summary.totalCurrent > 0);

    const afterRemove = await portfolioService.removeAssetFromPortfolio(userId, created.id, 'PETR4.SA');
    assert.strictEqual(afterRemove.summary.assetCount, 0);
  });
});
