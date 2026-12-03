import { query } from '../db/pool.js';

export const reportRepository = {
  async findAllByOrg(organizationId) {
    const { rows } = await query(
      `SELECT rp.*, u.name AS creator_name
       FROM reports rp
       LEFT JOIN users u ON u.id = rp.created_by
       WHERE rp.organization_id = $1
       ORDER BY rp.created_at DESC`,
      [organizationId]
    );
    return rows;
  },

  async create({ organizationId, title, description, filters, createdBy }) {
    const { rows } = await query(
      `INSERT INTO reports (organization_id, title, description, filters, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [organizationId, title, description, JSON.stringify(filters || {}), createdBy]
    );
    return rows[0];
  },

  async remove(id, organizationId) {
    const { rows } = await query(
      'DELETE FROM reports WHERE id = $1 AND organization_id = $2 RETURNING id, title',
      [id, organizationId]
    );
    return rows[0] || null;
  },
};
