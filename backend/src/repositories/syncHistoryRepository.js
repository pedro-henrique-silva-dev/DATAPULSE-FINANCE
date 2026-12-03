import { query } from '../db/pool.js';

export const syncHistoryRepository = {
  async create({ provider, recordsProcessed = 0, status = 'pending', errorMessage }) {
    const { rows } = await query(
      `INSERT INTO synchronization_history (provider, records_processed, status, error_message, started_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [provider, recordsProcessed, status, errorMessage]
    );
    return rows[0];
  },

  async update(id, { recordsProcessed, status, errorMessage, finishedAt }) {
    const { rows } = await query(
      `UPDATE synchronization_history
       SET records_processed = COALESCE($2, records_processed),
           status = COALESCE($3, status),
           error_message = COALESCE($4, error_message),
           finished_at = COALESCE($5, finished_at)
       WHERE id = $1
       RETURNING *`,
      [id, recordsProcessed, status, errorMessage, finishedAt]
    );
    return rows[0] || null;
  },

  async findAll(limit = 50) {
    const { rows } = await query(
      `SELECT * FROM synchronization_history ORDER BY started_at DESC LIMIT $1`,
      [limit]
    );
    return rows;
  },

  async findLatest() {
    const { rows } = await query(
      `SELECT * FROM synchronization_history ORDER BY started_at DESC LIMIT 1`
    );
    return rows[0] || null;
  },
};