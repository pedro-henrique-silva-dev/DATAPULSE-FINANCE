import { assetQuoteRepository, assetRepository } from '../repositories/index.js';

const CATALOG = [
  { symbol: 'PETR4.SA', name: 'Petrobras PN', close: 36.42, open: 36.1, high: 36.8, low: 35.9, variation: 0.88, volume: 45230100 },
  { symbol: 'VALE3.SA', name: 'Vale ON', close: 62.15, open: 62.4, high: 62.9, low: 61.7, variation: -0.42, volume: 22100400 },
  { symbol: 'ITUB4.SA', name: 'Itaú Unibanco PN', close: 34.1, open: 33.92, high: 34.3, low: 33.8, variation: 0.51, volume: 31022000 },
  { symbol: 'BBAS3.SA', name: 'Banco do Brasil ON', close: 25.8, open: 25.5, high: 26.02, low: 25.4, variation: 1.12, volume: 18900300 },
  { symbol: 'MGLU3.SA', name: 'Magazine Luiza ON', close: 8.45, open: 8.62, high: 8.7, low: 8.31, variation: -2.05, volume: 67300100 },
];

export async function ensureMarketCatalog() {
  const quotedAt = new Date();
  for (const item of CATALOG) {
    const asset = await assetRepository.upsert({
      symbol: item.symbol,
      name: item.name,
      market: 'B3',
      currency: 'BRL',
    });
    const existing = await assetQuoteRepository.findLatestByAsset(asset.id, 1);
    if (existing.length > 0) continue;
    await assetQuoteRepository.create({
      assetId: asset.id,
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
      variationPercent: item.variation,
      volume: item.volume,
      quoteAt: quotedAt,
      source: 'demo',
    });
  }
}
