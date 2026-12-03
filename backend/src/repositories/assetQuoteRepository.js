import { query } from '../db/pool.js';

export const assetQuoteRepository = {
  async create({ assetId, open, high, low, close, variationPercent, volume, quoteAt, source }) {
    const { rows } = await query(
      `INSERT INTO asset_quotes (asset_id, open_price, high_price, low_price, close_price, variation_percent, volume, quote_at, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [assetId, open, high, low, close, variationPercent, volume, quoteAt, source]
    );
    return rows[0];
  },

  async findLatestByAsset(assetId, limit = 1) {
    const { rows } = await query(
      `SELECT * FROM asset_quotes WHERE asset_id = $1 ORDER BY quote_at DESC LIMIT $2`,
      [assetId, limit]
    );
    return rows;
  },

  async findHistoryByAsset(assetId, startDate, endDate) {
    let sql = `SELECT * FROM asset_quotes WHERE asset_id = $1`;
    const params = [assetId];
    if (startDate) {
      sql += ` AND quote_at >= $2`;
      params.push(startDate);
    }
    if (endDate) {
      sql += ` AND quote_at <= $${params.length + 1}`;
      params.push(endDate);
    }
    sql += ` ORDER BY quote_at ASC`;
    const { rows } = await query(sql, params);
    return rows;
  },

  async findLatestBySymbol(symbol) {
    const sql = `
      SELECT aq.*, a.symbol, a.name, a.market, a.currency
      FROM asset_quotes aq
      JOIN assets a ON a.id = aq.asset_id
      WHERE a.symbol = $1
      ORDER BY aq.quote_at DESC
      LIMIT 1
    `;
    const { rows } = await query(sql, [symbol]);
    return rows[0] || null;
  },

  async findAllLatest() {
    const sql = `
      SELECT DISTINCT ON (a.id) aq.*, a.symbol, a.name, a.market, a.currency
      FROM asset_quotes aq
      JOIN assets a ON a.id = aq.asset_id
      WHERE a.is_active = TRUE
      ORDER BY a.id, aq.quote_at DESC
    `;
    const { rows } = await query(sql);
    return rows;
  },
};