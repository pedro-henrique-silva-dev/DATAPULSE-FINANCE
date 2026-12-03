import { test, describe, before, after } from 'node:test';
import { strict as assert } from 'node:assert';

process.env.NODE_ENV = 'test';
process.env.DB_DRIVER = 'pglite';
process.env.PGLITE_DATA_DIR = 'memory://';

const { assetRepository, assetQuoteRepository } = await import('../src/repositories/index.js');
const { syncHistoryRepository } = await import('../src/repositories/syncHistoryRepository.js');
const { getPool, closePool } = await import('../src/db/pool.js');
const { runMigrations } = await import('../src/db/migrate.js');

describe('ETAPA 04 - Repositórios Financeiros (Banco de Dados)', () => {
  let dbReady = false;

  before(async () => {
    try {
      await getPool();
      await runMigrations();
      dbReady = true;
    } catch (err) {
      dbReady = false;
      console.warn(`AVISO: Banco não disponível para testes de repositório: ${err.message}`);
    }
  });

  after(async () => {
    await closePool();
  });

  test('deve inicializar banco e executar migrations', () => {
    assert.ok(dbReady, 'Banco de dados deve estar pronto após migrations');
  });

  test('deve criar e consultar ativo no banco', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const asset = await assetRepository.upsert({
      symbol: 'PETR4.SA',
      name: 'Petróleo Brasileiro S.A. - PN',
      market: 'B3',
      currency: 'BRL',
    });

    assert.ok(asset.id);
    assert.strictEqual(asset.symbol, 'PETR4.SA');
    assert.strictEqual(asset.market, 'B3');
    assert.strictEqual(asset.currency, 'BRL');

    const found = await assetRepository.findBySymbol('PETR4.SA');
    assert.ok(found);
    assert.strictEqual(found.symbol, 'PETR4.SA');
  });

  test('deve criar cotação para o ativo', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const asset = await assetRepository.findBySymbol('PETR4.SA');
    assert.ok(asset, 'Ativo PETR4.SA deve existir');

    const quote = await assetQuoteRepository.create({
      assetId: asset.id,
      open: 34.20,
      high: 34.80,
      low: 34.10,
      close: 34.50,
      variationPercent: 0.88,
      volume: 15000000,
      quoteAt: new Date('2026-12-03T18:00:00-03:00'),
      source: 'twelve_data',
    });

    assert.ok(quote.id);
    assert.strictEqual(quote.asset_id, asset.id);
    assert.strictEqual(Number(quote.close_price), 34.50);
    assert.strictEqual(Number(quote.variation_percent), 0.88);
    assert.strictEqual(quote.source, 'twelve_data');
  });

  test('deve buscar cotação mais recente por símbolo', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const latest = await assetQuoteRepository.findLatestBySymbol('PETR4.SA');
    assert.ok(latest);
    assert.strictEqual(latest.symbol, 'PETR4.SA');
    assert.ok(Number.isFinite(Number(latest.close_price)));
  });

  test('deve buscar histórico de cotações por ativo', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const asset = await assetRepository.findBySymbol('PETR4.SA');
    const history = await assetQuoteRepository.findHistoryByAsset(asset.id);

    assert.ok(Array.isArray(history));
    assert.ok(history.length >= 1);
  });

  test('deve listar todas as cotações mais recentes', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const allLatest = await assetQuoteRepository.findAllLatest();
    assert.ok(Array.isArray(allLatest));
    assert.ok(allLatest.length >= 1);
  });

  test('deve criar registro de sincronização', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const sync = await syncHistoryRepository.create({
      provider: 'twelve_data',
      recordsProcessed: 5,
      status: 'success',
    });

    assert.ok(sync.id);
    assert.strictEqual(sync.provider, 'twelve_data');
    assert.strictEqual(sync.records_processed, 5);
    assert.strictEqual(sync.status, 'success');
    assert.ok(sync.started_at);
  });

  test('deve buscar o mais recente registro de sincronização', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const latest = await syncHistoryRepository.findLatest();
    assert.ok(latest);
    assert.strictEqual(latest.provider, 'twelve_data');
  });

  test('deve listar histórico de sincronizações', async (t) => {
    if (!dbReady) return t.skip('Banco indisponível');

    const all = await syncHistoryRepository.findAll(10);
    assert.ok(Array.isArray(all));
    assert.ok(all.length >= 1);
  });
});
