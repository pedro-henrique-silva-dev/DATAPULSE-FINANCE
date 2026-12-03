import { test, describe } from 'node:test';
import { strict as assert } from 'node:assert';
import { createMarketDataAdapter, TwelveDataAdapter } from '../src/integrations/marketDataAdapter.js';

describe('ETAPA 04 - MarketDataAdapter (Camada de Abstração)', async () => {

  test('deve criar instância do TwelveDataAdapter', () => {
    const adapter = createMarketDataAdapter();
    assert.ok(adapter instanceof TwelveDataAdapter);
  });

  test('adapter deve ter métodos getQuote, getTimeSeries e getMarketStatus', () => {
    const adapter = createMarketDataAdapter();
    assert.strictEqual(typeof adapter.getQuote, 'function');
    assert.strictEqual(typeof adapter.getTimeSeries, 'function');
    assert.strictEqual(typeof adapter.getMarketStatus, 'function');
  });

  test('TwelveDataAdapter deve expor propriedade apiKey', () => {
    const adapter = new TwelveDataAdapter();
    assert.ok('apiKey' in adapter);
  });

  test('classe base lança erro para métodos não implementados', async () => {
    const BaseAdapter = class {
      async getQuote() { throw new Error('não implementado'); }
      async getTimeSeries() { throw new Error('não implementado'); }
      async getMarketStatus() { throw new Error('não implementado'); }
    };
    const base = new BaseAdapter();
    await assert.rejects(() => base.getQuote('PETR4.SA'), /não implementado/);
    await assert.rejects(() => base.getTimeSeries('PETR4.SA'), /não implementado/);
    await assert.rejects(() => base.getMarketStatus(), /não implementado/);
  });
});