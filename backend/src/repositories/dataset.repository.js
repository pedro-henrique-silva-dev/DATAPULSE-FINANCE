import { query } from '../db/pool.js';

export const datasetRepository = {
  async findAllByOrg(organizationId) {
    const { rows } = await query(
      `SELECT d.*, u.name AS creator_name,
              COUNT(r.id)::int AS records_count,
              COALESCE(SUM(r.amount), 0)::numeric(14,2) AS total_amount
       FROM datasets d
       LEFT JOIN users u ON u.id = d.created_by
       LEFT JOIN records r ON r.dataset_id = d.id
       WHERE d.organization_id = $1
       GROUP BY d.id, u.name
       ORDER BY d.created_at DESC`,
      [organizationId]
    );
    return rows;
  },

  async findByIdAndOrg(id, organizationId) {
    const { rows } = await query(
      `SELECT d.*, u.name AS creator_name
       FROM datasets d
       LEFT JOIN users u ON u.id = d.created_by
       WHERE d.id = $1 AND d.organization_id = $2`,
      [id, organizationId]
    );
    return rows[0] || null;
  },

  async create({ organizationId, name, description, category, sourceType, createdBy }) {
    const { rows } = await query(
      `INSERT INTO datasets (organization_id, name, description, category, source_type, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [organizationId, name, description, category, sourceType, createdBy]
    );
    return rows[0];
  },

  async update(id, organizationId, { name, description, category, sourceType }) {
    const { rows } = await query(
      `UPDATE datasets
       SET name = COALESCE($3, name),
           description = COALESCE($4, description),
           category = COALESCE($5, category),
           source_type = COALESCE($6, source_type),
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2
       RETURNING *`,
      [id, organizationId, name ?? null, description ?? null, category ?? null, sourceType ?? null]
    );
    return rows[0] || null;
  },

  async remove(id, organizationId) {
    const { rows } = await query(
      'DELETE FROM datasets WHERE id = $1 AND organization_id = $2 RETURNING id, name',
      [id, organizationId]
    );
    return rows[0] || null;
  },
};
