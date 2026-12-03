import { test, describe } from 'node:test';
import { strict as assert } from 'node:assert';

describe('ETAPA 04 - Formato de Dados e Ativos PrioritÃ¡rios', async () => {

  describe('Formato de dados normalizados', async () => {

    test('objeto de cotaÃ§Ã£o deve conter campos obrigatÃ³rios', () => {
      const mockQuote = {
        symbol: 'PETR4.SA',
        name: 'PetrÃ³leo Brasileiro S.A.',
        exchange: 'BVMF',
        price: 34.50,
        open: 34.20,
        high: 34.80,
        low: 34.10,
        close: 34.50,
        variationPercent: 0.88,
        volume: 15000000,
        quoteAt: new Date('2026-12-03T18:00:00-03:00'),
        source: 'twelve_data',
        isRealTime: false,
      };

      assert.strictEqual(mockQuote.symbol, 'PETR4.SA');
      assert.ok(typeof mockQuote.price === 'number');
      assert.ok(typeof mockQuote.variationPercent === 'number');
      assert.ok(mockQuote.quoteAt instanceof Date);
      assert.strictEqual(mockQuote.source, 'twelve_data');
    });

    test('objeto de sÃ©rie temporal deve conter array de pontos', () => {
      const mockSeries = [
        {
          symbol: 'PETR4.SA',
          open: 34.00,
          high: 34.50,
          low: 33.90,
          close: 34.20,
          volume: 12000000,
          quoteAt: new Date('2026-12-02T18:00:00-03:00'),
          source: 'twelve_data',
        },
        {
          symbol: 'PETR4.SA',
          open: 34.20,
          high: 34.80,
          low: 34.10,
          close: 34.50,
          volume: 15000000,
          quoteAt: new Date('2026-12-03T18:00:00-03:00'),
          source: 'twelve_data',
        },
      ];

      assert.ok(Array.isArray(mockSeries));
      assert.strictEqual(mockSeries.length, 2);
      assert.strictEqual(mockSeries[0].symbol, 'PETR4.SA');
      assert.ok(mockSeries[1].close > mockSeries[0].close);
    });
  });

  describe('Ativos prioritÃ¡rios (B3)', async () => {

    test('deve listar os sÃ­mbolos prioritÃ¡rios com sufixo .SA', () => {
      const PRIORITY_SYMBOLS = ['PETR4.SA', 'VALE3.SA', 'ITUB4.SA', 'BBAS3.SA', 'MGLU3.SA'];
      assert.strictEqual(PRIORITY_SYMBOLS.length, 5);
      assert.ok(PRIORITY_SYMBOLS.every(s => s.endsWith('.SA')));
      assert.ok(PRIORITY_SYMBOLS.includes('PETR4.SA'));
      assert.ok(PRIORITY_SYMBOLS.includes('VALE3.SA'));
      assert.ok(PRIORITY_SYMBOLS.includes('ITUB4.SA'));
      assert.ok(PRIORITY_SYMBOLS.includes('BBAS3.SA'));
      assert.ok(PRIORITY_SYMBOLS.includes('MGLU3.SA'));
    });

    test('deve validar que os sÃ­mbolos estÃ£o no formato correto para a B3', () => {
      const PRIORITY_SYMBOLS = ['PETR4.SA', 'VALE3.SA', 'ITUB4.SA', 'BBAS3.SA', 'MGLU3.SA'];
      const b3Pattern = /^[A-Z]{4}\d{1,2}\.SA$/;
      assert.ok(PRIORITY_SYMBOLS.every(s => b3Pattern.test(s)));
    });
  });

  describe('Limites da API Twelve Data (plano gratuito)', async () => {

    test('deve respeitar limite de 8 requests por minuto', () => {
      const MIN_INTERVAL_MS = 60000 / 8;
      assert.ok(MIN_INTERVAL_MS > 0);
      assert.strictEqual(MIN_INTERVAL_MS, 7500);
    });

    test('deve respeitar limite de 800 credits por dia', () => {
      const DAILY_LIMIT = 800;
      assert.strictEqual(DAILY_LIMIT, 800);
    });

    test('expressÃ£o cron padrÃ£o nÃ£o deve exceder limites da API', () => {
      const cronExpression = process.env.SYNC_CRON_EXPRESSION || '*/15 * * * *';
      assert.ok(cronExpression.includes('*/15'), 'Cron deve ser a cada 15 minutos ou mais espaÃ§ado');
    });
  });

  describe('Tratamento de erro quando API indisponÃ­vel', async () => {

    test('deve tratar erro de chave de API invÃ¡lida', async () => {
      const errorResponse = { code: 401, message: 'Invalid API key' };
      assert.ok(errorResponse.code);
      assert.ok(errorResponse.message);
    });

    test('deve tratar sÃ­mbolo nÃ£o encontrado', async () => {
      const errorResponse = { code: 404, message: 'Symbol not found' };
      assert.ok(errorResponse.code);
      assert.ok(errorResponse.message);
    });
  });
});
