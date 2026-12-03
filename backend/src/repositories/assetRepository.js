import { query } from '../db/pool.js';

export const assetRepository = {
  async findAll({ isActive = true, market } = {}) {
    let sql = `SELECT * FROM assets WHERE is_active = $1`;
    const params = [isActive];
    if (market) {
      sql += ` AND market = $2`;
      params.push(market);
    }
    sql += ` ORDER BY symbol ASC`;
    const { rows } = await query(sql, params);
    return rows;
  },

  async findById(id) {
    const { rows } = await query(`SELECT * FROM assets WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  async findBySymbol(symbol) {
    const { rows } = await query(`SELECT * FROM assets WHERE symbol = $1`, [symbol]);
    return rows[0] || null;
  },

  async create({ symbol, name, market, currency }) {
    const { rows } = await query(
      `INSERT INTO assets (symbol, name, market, currency)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [symbol, name, market, currency]
    );
    return rows[0];
  },

  async upsert({ symbol, name, market, currency }) {
    const { rows } = await query(
      `INSERT INTO assets (symbol, name, market, currency)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (symbol) DO UPDATE SET
         name = EXCLUDED.name,
         market = EXCLUDED.market,
         currency = EXCLUDED.currency,
         updated_at = NOW()
       RETURNING *`,
      [symbol, name, market, currency]
    );
    return rows[0];
  },
};