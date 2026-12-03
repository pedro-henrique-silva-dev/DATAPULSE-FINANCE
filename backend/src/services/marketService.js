import {
  assetRepository,
  assetQuoteRepository,
} from '../repositories/index.js';
import { createMarketDataAdapter } from '../integrations/marketDataAdapter.js';
import { syncHistoryRepository } from '../repositories/syncHistoryRepository.js';
import { notFound, badRequest } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const PRIORITY_SYMBOLS = ['PETR4.SA', 'VALE3.SA', 'ITUB4.SA', 'BBAS3.SA', 'MGLU3.SA'];

export const marketService = {
  async syncPriorityAssets() {
    const adapter = createMarketDataAdapter();
    const syncRecord = await syncHistoryRepository.create({
      provider: 'twelve_data',
      status: 'pending',
    });

    let recordsProcessed = 0;
    let failedSymbols = [];

    for (const symbol of PRIORITY_SYMBOLS) {
      try {
        let asset = await assetRepository.findBySymbol(symbol);
        if (!asset) {
          asset = await assetRepository.upsert({
            symbol,
            name: symbol,
            market: 'B3',
            currency: 'BRL',
          });
        }

        const quote = await adapter.getQuote(symbol);
        await assetQuoteRepository.create({
          assetId: asset.id,
          open: quote.open,
          high: quote.high,
          low: quote.low,
          close: quote.close,
          variationPercent: quote.variationPercent,
          volume: quote.volume,
          quoteAt: quote.quoteAt,
          source: quote.source,
        });
        recordsProcessed += 1;
        logger.info(`Cotação sincronizada: ${symbol}`, { price: quote.close });
      } catch (err) {
        logger.error(`Falha ao sincronizar ${symbol}`, { message: err.message });
        failedSymbols.push(symbol);
      }
    }

    const status = failedSymbols.length === 0 ? 'success' : failedSymbols.length < PRIORITY_SYMBOLS.length ? 'partial' : 'failed';

    await syncHistoryRepository.update(syncRecord.id, {
      recordsProcessed,
      status,
      errorMessage: failedSymbols.length > 0 ? `Falhas: ${failedSymbols.join(', ')}` : null,
      finishedAt: new Date(),
    });

    return {
      syncId: syncRecord.id,
      status,
      recordsProcessed,
      failedSymbols,
      totalAttempted: PRIORITY_SYMBOLS.length,
    };
  },

  async syncAsset(symbol) {
    const adapter = createMarketDataAdapter();
    let asset = await assetRepository.findBySymbol(symbol);
    if (!asset) {
      throw notFound(`Ativo ${symbol} não encontrado no catálogo`);
    }

    const quote = await adapter.getQuote(symbol);
    const created = await assetQuoteRepository.create({
      assetId: asset.id,
      open: quote.open,
      high: quote.high,
      low: quote.low,
      close: quote.close,
      variationPercent: quote.variationPercent,
      volume: quote.volume,
      quoteAt: quote.quoteAt,
      source: quote.source,
    });

    return { asset, quote: created };
  },

  async getLatestQuotes() {
    return assetQuoteRepository.findAllLatest();
  },

  async getQuoteBySymbol(symbol) {
    const quote = await assetQuoteRepository.findLatestBySymbol(symbol);
    if (!quote) throw notFound(`Cotação não encontrada para ${symbol}`);
    return quote;
  },

  async getHistory(symbol, startDate, endDate) {
    const asset = await assetRepository.findBySymbol(symbol);
    if (!asset) throw notFound(`Ativo ${symbol} não encontrado`);

    return assetQuoteRepository.findHistoryByAsset(asset.id, startDate, endDate);
  },

  async getMarketStatus() {
    const adapter = createMarketDataAdapter();
    return adapter.getMarketStatus();
  },

  async listAssets() {
    return assetRepository.findAll();
  },

  async listSyncHistory(limit = 50) {
    return syncHistoryRepository.findAll(limit);
  },
};