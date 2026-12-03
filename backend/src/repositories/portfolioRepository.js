import { query } from '../db/pool.js';

export const portfolioRepository = {
  async findByUser(userId) {
    const { rows } = await query(
      `SELECT * FROM portfolios WHERE user_id = $1 ORDER BY name ASC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await query(
      `SELECT * FROM portfolios WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return rows[0] || null;
  },

  async create({ userId, name }) {
    const { rows } = await query(
      `INSERT INTO portfolios (user_id, name) VALUES ($1, $2) RETURNING *`,
      [userId, name]
    );
    return rows[0];
  },

  async update(id, userId, { name }) {
    const { rows } = await query(
      `UPDATE portfolios SET name = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *`,
      [name, id, userId]
    );
    return rows[0] || null;
  },

  async delete(id, userId) {
    const { rows } = await query(
      `DELETE FROM portfolios WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId]
    );
    return rows[0] || null;
  },

  async addAsset(portfolioId, assetId, quantity, purchasePrice, purchaseDate) {
    const { rows } = await query(
      `INSERT INTO portfolio_assets (portfolio_id, asset_id, quantity, purchase_price, purchase_date)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (portfolio_id, asset_id) DO UPDATE SET
         quantity = portfolio_assets.quantity + EXCLUDED.quantity,
         purchase_price = EXCLUDED.purchase_price,
         purchase_date = EXCLUDED.purchase_date
       RETURNING *`,
      [portfolioId, assetId, quantity, purchasePrice, purchaseDate]
    );
    return rows[0];
  },

  async removeAsset(portfolioId, assetId) {
    const { rows } = await query(
      `DELETE FROM portfolio_assets WHERE portfolio_id = $1 AND asset_id = $2 RETURNING *`,
      [portfolioId, assetId]
    );
    return rows[0] || null;
  },

  async getAssetsWithQuotes(portfolioId) {
    const sql = `
      SELECT pa.id, pa.asset_id, pa.quantity, pa.purchase_price, pa.purchase_date,
             a.symbol, a.name, a.market, a.currency,
             aq.close_price AS current_price, aq.variation_percent, aq.quote_at
      FROM portfolio_assets pa
      JOIN assets a ON a.id = pa.asset_id
      LEFT JOIN LATERAL (
        SELECT * FROM asset_quotes aq2
        WHERE aq2.asset_id = a.id
        ORDER BY aq2.quote_at DESC LIMIT 1
      ) aq ON TRUE
      WHERE pa.portfolio_id = $1
      ORDER BY a.symbol ASC
    `;
    const { rows } = await query(sql, [portfolioId]);
    return rows;
  },
};