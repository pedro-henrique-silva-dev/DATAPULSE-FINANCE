import { query } from '../db/pool.js';

export const userRepository = {
  async findAllByOrg(organizationId) {
    const { rows } = await query(
      `SELECT id, organization_id, name, email, role, status, avatar_color, last_login_at, created_at
       FROM users
       WHERE organization_id = $1
       ORDER BY created_at DESC`,
      [organizationId]
    );
    return rows;
  },

  async findByIdAndOrg(id, organizationId) {
    const { rows } = await query(
      `SELECT id, organization_id, name, email, role, status, avatar_color, last_login_at, created_at
       FROM users
       WHERE id = $1 AND organization_id = $2`,
      [id, organizationId]
    );
    return rows[0] || null;
  },

  async countActiveAdmins(organizationId) {
    const { rows } = await query(
      `SELECT COUNT(*)::int AS total
       FROM users
       WHERE organization_id = $1 AND role = 'admin' AND status = 'active'`,
      [organizationId]
    );
    return rows[0]?.total || 0;
  },

  async create({ organizationId, name, email, passwordHash, role, avatarColor }) {
    const { rows } = await query(
      `INSERT INTO users (organization_id, name, email, password_hash, role, status, avatar_color)
       VALUES ($1, $2, $3, $4, $5, 'active', $6)
       RETURNING id, organization_id, name, email, role, status, avatar_color, created_at`,
      [organizationId, name, email, passwordHash, role, avatarColor]
    );
    return rows[0];
  },

  async update(id, organizationId, { name, role, status, avatarColor }) {
    const { rows } = await query(
      `UPDATE users
       SET name = COALESCE($3, name),
           role = COALESCE($4, role),
           status = COALESCE($5, status),
           avatar_color = COALESCE($6, avatar_color),
           updated_at = NOW()
       WHERE id = $1 AND organization_id = $2
       RETURNING id, organization_id, name, email, role, status, avatar_color, last_login_at, created_at`,
      [id, organizationId, name ?? null, role ?? null, status ?? null, avatarColor ?? null]
    );
    return rows[0] || null;
  },

  async remove(id, organizationId) {
    const { rows } = await query(
      'DELETE FROM users WHERE id = $1 AND organization_id = $2 RETURNING id, email, name',
      [id, organizationId]
    );
    return rows[0] || null;
  },
};
