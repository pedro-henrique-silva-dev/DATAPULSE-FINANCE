import { query } from '../db/pool.js';

export const watchlistRepository = {
  async findByUser(userId) {
    const { rows } = await query(
      `SELECT * FROM watchlists WHERE user_id = $1 ORDER BY name ASC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await query(
      `SELECT * FROM watchlists WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return rows[0] || null;
  },

  async create({ userId, name }) {
    const { rows } = await query(
      `INSERT INTO watchlists (user_id, name) VALUES ($1, $2) RETURNING *`,
      [userId, name]
    );
    return rows[0];
  },

  async update(id, userId, { name }) {
    const { rows } = await query(
      `UPDATE watchlists SET name = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *`,
      [name, id, userId]
    );
    return rows[0] || null;
  },

  async delete(id, userId) {
    const { rows } = await query(
      `DELETE FROM watchlists WHERE id = $1 AND user_id = $2 RETURNING *`,
      [id, userId]
    );
    return rows[0] || null;
  },

  async addAsset(watchlistId, assetId) {
    const { rows } = await query(
      `INSERT INTO watchlist_assets (watchlist_id, asset_id)
       VALUES ($1, $2)
       ON CONFLICT (watchlist_id, asset_id) DO NOTHING
       RETURNING *`,
      [watchlistId, assetId]
    );
    return rows[0] || null;
  },

  async removeAsset(watchlistId, assetId) {
    const { rows } = await query(
      `DELETE FROM watchlist_assets WHERE watchlist_id = $1 AND asset_id = $2 RETURNING *`,
      [watchlistId, assetId]
    );
    return rows[0] || null;
  },

  async getAssets(watchlistId) {
    const sql = `
      SELECT a.id, a.symbol, a.name, a.market, a.currency, a.is_active,
             aq.close_price, aq.variation_percent, aq.quote_at, aq.volume
      FROM assets a
      JOIN watchlist_assets wa ON wa.asset_id = a.id
      LEFT JOIN LATERAL (
        SELECT * FROM asset_quotes aq2
        WHERE aq2.asset_id = a.id
        ORDER BY aq2.quote_at DESC LIMIT 1
      ) aq ON TRUE
      WHERE wa.watchlist_id = $1 AND a.is_active = TRUE
      ORDER BY a.symbol ASC
    `;
    const { rows } = await query(sql, [watchlistId]);
    return rows;
  },
};